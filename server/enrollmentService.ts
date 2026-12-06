import { randomInt, randomUUID } from "node:crypto";
import { and, desc, eq, gte, isNull } from "drizzle-orm";
import { jwtVerify } from "jose";
import type { Request } from "express";
import {
  applications,
  activityLog,
  staffAccounts,
  adminGoogleAccounts,
  users,
  type Application,
} from "../drizzle/schema";
import {
  enrollmentPackets,
  enrollmentDocuments,
  enrollmentAccessChallenges,
} from "../drizzle/enrollmentSchema";
import {
  enrollmentProfileInput,
  getFullEnrollmentRequirements,
  getMissingEnrollmentRequirements,
  ENROLLMENT_MAX_FILE_BYTES,
  ENROLLMENT_MAX_TOTAL_BYTES,
  type EnrollmentProfile,
  type EnrollmentPacketSummary,
} from "../shared/fullEnrollment";
import type { TrpcContext } from "./_core/context";
import { getDb } from "./db";
import { sendEmail } from "./emailService";
import { storagePut, storageGetSignedUrl } from "./storage";
import {
  decryptEnrollmentFile,
  encryptEnrollmentFile,
  enrollmentCodeHash,
  enrollmentCookie,
  enrollmentError,
  enrollmentHash,
  ENROLLMENT_CHALLENGE_MS,
  guardEnrollmentIp,
  normalizeEnrollmentEmail,
  readBoundedEnrollmentResponse,
  readEnrollmentSession,
  secureEqual,
  signEnrollmentSession,
  validateEnrollmentFile,
} from "./enrollmentSecurity";

type Database = NonNullable<Awaited<ReturnType<typeof getDb>>>;
type Executor = Pick<Database, "select" | "insert" | "update" | "delete">;
type Packet = typeof enrollmentPackets.$inferSelect;
type Document = typeof enrollmentDocuments.$inferSelect;
export type EnrollmentFamily = NonNullable<
  Awaited<ReturnType<typeof readEnrollmentSession>>
>;
export type EnrollmentStaff = { actor: string };
const activeApplication = (id: number) =>
  and(
    eq(applications.id, id),
    eq(applications.isDeleted, false),
    eq(applications.isArchived, false)
  );

async function database() {
  const db = await getDb();
  if (!db) throw enrollmentError("INTERNAL_SERVER_ERROR");
  return db;
}
async function withTransaction<T>(work: (tx: Executor) => Promise<T>) {
  return (await database()).transaction(work);
}
async function lockApplication(
  tx: Executor,
  applicationId: number
): Promise<Application> {
  const [app] = await tx
    .select()
    .from(applications)
    .where(activeApplication(applicationId))
    .limit(1)
    .for("update");
  if (!app)
    throw enrollmentError("NOT_FOUND", "Enrollment file is unavailable.");
  return app;
}
function assertFamilyLive(app: Application, family: EnrollmentFamily) {
  if (
    family.expiresAtMs <= Date.now() ||
    app.id !== family.applicationId ||
    app.isDeleted ||
    app.isArchived ||
    !secureEqual(normalizeEnrollmentEmail(app.parentEmail), family.email)
  )
    throw enrollmentError(
      "UNAUTHORIZED",
      "Please verify enrollment access again."
    );
}
export async function authenticateEnrollmentFamily(
  req: Request
): Promise<EnrollmentFamily | null> {
  const family = await readEnrollmentSession(req);
  if (!family) return null;
  const [app] = await (await database())
    .select()
    .from(applications)
    .where(activeApplication(family.applicationId))
    .limit(1);
  if (
    !app ||
    !secureEqual(normalizeEnrollmentEmail(app.parentEmail), family.email)
  )
    return null;
  return family;
}
export async function requireEnrollmentFamily(req: Request) {
  const family = await authenticateEnrollmentFamily(req);
  if (!family)
    throw enrollmentError(
      "UNAUTHORIZED",
      "Please verify enrollment access again."
    );
  return family;
}
async function lockPacket(
  tx: Executor,
  applicationId: number,
  create = false
): Promise<Packet | null> {
  let [packet] = await tx
    .select()
    .from(enrollmentPackets)
    .where(eq(enrollmentPackets.applicationId, applicationId))
    .limit(1)
    .for("update");
  if (!packet && create) {
    const now = Date.now();
    const id = randomUUID();
    await tx
      .insert(enrollmentPackets)
      .values({
        id,
        applicationId,
        status: "draft",
        revision: 0,
        createdAtMs: now,
        updatedAtMs: now,
      });
    [packet] = await tx
      .select()
      .from(enrollmentPackets)
      .where(eq(enrollmentPackets.id, id))
      .limit(1)
      .for("update");
    if (!packet) throw enrollmentError("INTERNAL_SERVER_ERROR");
  }
  return packet ?? null;
}
// Locking reads are current reads on MySQL/TiDB, not an earlier repeatable-read snapshot.
const getDocuments = (tx: Executor, packetId: string) =>
  tx
    .select()
    .from(enrollmentDocuments)
    .where(eq(enrollmentDocuments.packetId, packetId))
    .orderBy(enrollmentDocuments.uploadedAtMs)
    .for("update");
function savedProfile(packet: Packet): EnrollmentProfile | null {
  if (!packet.profile) return null;
  try {
    return enrollmentProfileInput.parse(JSON.parse(packet.profile));
  } catch {
    throw enrollmentError(
      "CONFLICT",
      "Enrollment profile must be saved again."
    );
  }
}
export function enrollmentSummary(
  app: Application,
  packet: Packet,
  docs: Document[]
): EnrollmentPacketSummary {
  const profile = savedProfile(packet);
  const missingRequirementIds = profile
    ? getMissingEnrollmentRequirements(profile, docs)
    : [];
  return {
    id: packet.id,
    applicationId: app.id,
    leadId: app.leadId,
    studentName: `${app.studentFirstName} ${app.studentLastName}`.trim(),
    profile,
    status: packet.status,
    revision: packet.revision,
    documents: docs.map(
      ({ id, requirementId, fileName, mimeType, sizeBytes, uploadedAtMs }) => ({
        id,
        requirementId,
        fileName,
        mimeType,
        sizeBytes,
        uploadedAtMs,
      })
    ),
    missingRequirementIds,
    ready:
      !!profile &&
      missingRequirementIds.length === 0 &&
      docs.reduce((sum, d) => sum + d.sizeBytes, 0) <=
        ENROLLMENT_MAX_TOTAL_BYTES,
    submittedAtMs: packet.submittedAtMs ?? null,
    reviewNote: packet.reviewNote ?? null,
  };
}
function editable(packet: Packet) {
  if (packet.status !== "draft" && packet.status !== "changes_requested")
    throw enrollmentError("CONFLICT", "This enrollment file is read-only.");
}
async function updatePacket(
  tx: Executor,
  packet: Packet,
  values: Partial<typeof enrollmentPackets.$inferInsert>
): Promise<Packet> {
  await tx
    .update(enrollmentPackets)
    .set({ ...values, revision: packet.revision + 1, updatedAtMs: Date.now() })
    .where(
      and(
        eq(enrollmentPackets.id, packet.id),
        eq(enrollmentPackets.revision, packet.revision)
      )
    );
  const [updated] = await tx
    .select()
    .from(enrollmentPackets)
    .where(eq(enrollmentPackets.id, packet.id))
    .limit(1)
    .for("update");
  if (!updated || updated.revision !== packet.revision + 1)
    throw enrollmentError(
      "CONFLICT",
      "Enrollment file changed. Please try again."
    );
  return updated;
}
async function familyPacket<T>(
  family: EnrollmentFamily,
  work: (tx: Executor, app: Application, packet: Packet) => Promise<T>
) {
  return withTransaction(async tx => {
    const app = await lockApplication(tx, family.applicationId);
    assertFamilyLive(app, family);
    const packet = await lockPacket(tx, app.id, true);
    return work(tx, app, packet!);
  });
}

export async function requestEnrollmentAccess(
  req: Request,
  input: { leadId: string; email: string; language: "en" | "es" }
) {
  guardEnrollmentIp(req, "access");
  const id = randomUUID();
  const email = normalizeEnrollmentEmail(input.email);
  const code = randomInt(0, 1000000).toString().padStart(6, "0");
  const result = await withTransaction(async tx => {
    const [app] = await tx
      .select()
      .from(applications)
      .where(
        and(
          eq(applications.leadId, input.leadId.trim().toUpperCase()),
          eq(applications.isDeleted, false),
          eq(applications.isArchived, false)
        )
      )
      .limit(1)
      .for("update");
    // A synthetic challenge reveals neither application existence nor student identity.
    if (!app || !secureEqual(normalizeEnrollmentEmail(app.parentEmail), email))
      return "unknown" as const;
    const now = Date.now();
    const recent = await tx
      .select()
      .from(enrollmentAccessChallenges)
      .where(
        and(
          eq(enrollmentAccessChallenges.applicationId, app.id),
          gte(enrollmentAccessChallenges.createdAtMs, now - 60 * 60 * 1000)
        )
      )
      .orderBy(desc(enrollmentAccessChallenges.createdAtMs));
    if (
      (recent[0] && now - recent[0].createdAtMs < 60000) ||
      recent.length >= 5 ||
      recent
        .filter(c => c.createdAtMs >= now - ENROLLMENT_CHALLENGE_MS)
        .reduce((sum, c) => sum + c.attempts, 0) >= 5
    )
      return "limited" as const;
    await tx
      .update(enrollmentAccessChallenges)
      .set({ consumedAtMs: now })
      .where(
        and(
          eq(enrollmentAccessChallenges.applicationId, app.id),
          isNull(enrollmentAccessChallenges.consumedAtMs)
        )
      );
    // Pending/failed delivery cannot be verified. Cooldown remains durable even after delivery failure.
    await tx
      .insert(enrollmentAccessChallenges)
      .values({
        id,
        applicationId: app.id,
        codeHash: enrollmentCodeHash(id, app.id, email, code),
        attempts: 0,
        createdAtMs: now,
        expiresAtMs: now + ENROLLMENT_CHALLENGE_MS,
        consumedAtMs: now,
      });
    let success = false;
    try {
      const sent = await sendEmail({
        to: email,
        subject:
          input.language === "es"
            ? "Código de acceso de inscripción UOIA"
            : "UOIA enrollment access code",
        html:
          input.language === "es"
            ? `<p>Tu código de acceso de inscripción es <strong>${code}</strong>.</p><p>Caduca en 10 minutos. No lo compartas. Si no solicitaste este código, ignora este correo.</p>`
            : `<p>Your enrollment access code is <strong>${code}</strong>.</p><p>It expires in 10 minutes. Do not share it. If you did not request this code, ignore this email.</p>`,
      });
      success = sent.success;
    } catch {
      /* Never log provider responses, addresses or codes. */
    }
    if (!success) return "delivery_failed" as const;
    await tx
      .update(enrollmentAccessChallenges)
      .set({ consumedAtMs: null })
      .where(eq(enrollmentAccessChallenges.id, id));
    return "sent" as const;
  });
  if (result === "delivery_failed")
    throw enrollmentError(
      "INTERNAL_SERVER_ERROR",
      "Enrollment access email could not be delivered. Please try again later."
    );
  // Suppressed/cooldown/unknown requests have the same public response; no actual-send claim in UI wording.
  return { challengeId: id, sent: true } as const;
}
export async function verifyEnrollmentAccess(
  req: Request,
  input: { challengeId: string; code: string }
) {
  guardEnrollmentIp(req, "verify");
  const outcome = await withTransaction(async tx => {
    // First read only discovers the application lock; every challenge is re-read after that lock.
    const [found] = await tx
      .select()
      .from(enrollmentAccessChallenges)
      .where(eq(enrollmentAccessChallenges.id, input.challengeId))
      .limit(1);
    if (!found) {
      secureEqual(
        enrollmentCodeHash(input.challengeId, 0, "", input.code),
        "0".repeat(64)
      );
      return null;
    }
    const [app] = await tx
      .select()
      .from(applications)
      .where(activeApplication(found.applicationId))
      .limit(1)
      .for("update");
    const [challenge] = await tx
      .select()
      .from(enrollmentAccessChallenges)
      .where(eq(enrollmentAccessChallenges.id, found.id))
      .limit(1)
      .for("update");
    if (!app || !challenge) return null;
    const now = Date.now();
    const recent = await tx
      .select()
      .from(enrollmentAccessChallenges)
      .where(
        and(
          eq(enrollmentAccessChallenges.applicationId, app.id),
          gte(
            enrollmentAccessChallenges.createdAtMs,
            now - ENROLLMENT_CHALLENGE_MS
          )
        )
      )
      .for("update");
    const matches = secureEqual(
      challenge.codeHash,
      enrollmentCodeHash(challenge.id, app.id, app.parentEmail, input.code)
    );
    if (
      challenge.consumedAtMs !== null ||
      challenge.expiresAtMs <= now ||
      challenge.attempts >= 5 ||
      recent.reduce((sum, c) => sum + c.attempts, 0) >= 5
    )
      return null;
    if (!matches) {
      await tx
        .update(enrollmentAccessChallenges)
        .set({
          attempts: challenge.attempts + 1,
          ...(challenge.attempts + 1 >= 5 ? { consumedAtMs: now } : {}),
        })
        .where(eq(enrollmentAccessChallenges.id, challenge.id));
      return null;
    }
    const token = await signEnrollmentSession(app.id, app.parentEmail);
    await tx
      .update(enrollmentAccessChallenges)
      .set({ consumedAtMs: now })
      .where(eq(enrollmentAccessChallenges.id, challenge.id));
    return token;
  });
  if (!outcome)
    throw enrollmentError(
      "UNAUTHORIZED",
      "The access code is invalid or expired."
    );
  return outcome;
}

export async function getEnrollmentMine(
  req: Request
): Promise<EnrollmentPacketSummary | null> {
  const family = await authenticateEnrollmentFamily(req);
  if (!family) return null;
  return familyPacket(family, async (tx, app, packet) =>
    enrollmentSummary(app, packet, await getDocuments(tx, packet.id))
  );
}
export async function saveEnrollmentProfile(
  family: EnrollmentFamily,
  profile: EnrollmentProfile
) {
  const parsed = enrollmentProfileInput.parse(profile);
  return familyPacket(family, async (tx, app, packet) => {
    editable(packet);
    const allowed = new Set(
      getFullEnrollmentRequirements(parsed).map(row => row.id)
    );
    for (const doc of await getDocuments(tx, packet.id))
      if (!allowed.has(doc.requirementId))
        await tx
          .delete(enrollmentDocuments)
          .where(
            and(
              eq(enrollmentDocuments.id, doc.id),
              eq(enrollmentDocuments.packetId, packet.id)
            )
          );
    const updated = await updatePacket(tx, packet, {
      profile: JSON.stringify(parsed),
      schoolLevel: parsed.schoolLevel,
    });
    return enrollmentSummary(app, updated, await getDocuments(tx, packet.id));
  });
}
export async function removeEnrollmentDocument(
  family: EnrollmentFamily,
  documentId: string
) {
  return familyPacket(family, async (tx, app, packet) => {
    editable(packet);
    const [doc] = await tx
      .select()
      .from(enrollmentDocuments)
      .where(
        and(
          eq(enrollmentDocuments.id, documentId),
          eq(enrollmentDocuments.packetId, packet.id)
        )
      )
      .limit(1);
    if (!doc) throw enrollmentError("NOT_FOUND", "Document is unavailable.");
    await tx
      .delete(enrollmentDocuments)
      .where(
        and(
          eq(enrollmentDocuments.id, doc.id),
          eq(enrollmentDocuments.packetId, packet.id)
        )
      );
    const updated = await updatePacket(tx, packet, {});
    return enrollmentSummary(app, updated, await getDocuments(tx, packet.id));
  });
}
export async function assertEnrollmentUploadAllowed(family: EnrollmentFamily) {
  return familyPacket(family, async (_tx, _app, packet) => {
    editable(packet);
    if (!savedProfile(packet))
      throw enrollmentError(
        "BAD_REQUEST",
        "Save the enrollment profile before uploading documents."
      );
  });
}
export async function uploadEnrollmentDocument(
  family: EnrollmentFamily,
  requirementId: string,
  bytes: Buffer,
  originalName: string,
  mimeType: string
) {
  const validated = validateEnrollmentFile(bytes, originalName, mimeType);
  return familyPacket(family, async (tx, app, packet) => {
    editable(packet);
    const profile = savedProfile(packet);
    if (
      !profile ||
      !getFullEnrollmentRequirements(profile).some(r => r.id === requirementId)
    )
      throw enrollmentError(
        "BAD_REQUEST",
        "This document category is not applicable to the saved profile."
      );
    const docs = await getDocuments(tx, packet.id);
    if (
      docs.some(
        d =>
          d.requirementId !== requirementId &&
          secureEqual(d.contentHash, validated.contentHash)
      )
    )
      throw enrollmentError(
        "BAD_REQUEST",
        "Use a different document for each document category."
      );
    const existing = docs.find(d => d.requirementId === requirementId);
    if (
      docs
        .filter(d => d.requirementId !== requirementId)
        .reduce((sum, d) => sum + d.sizeBytes, 0) +
        bytes.length >
      ENROLLMENT_MAX_TOTAL_BYTES
    )
      throw enrollmentError(
        "BAD_REQUEST",
        "Enrollment file exceeds the total document size limit."
      );
    if (existing && secureEqual(existing.contentHash, validated.contentHash)) {
      await readEnrollmentDocumentBytes(existing);
      return enrollmentSummary(app, packet, docs);
    }
    const id = randomUUID();
    const envelope = encryptEnrollmentFile(bytes, packet.id, requirementId);
    // Save the real key returned by storagePut: it appends its own random suffix.
    const uploaded = await storagePut(
      `enrollment-encrypted/${packet.id}/${id}.bin`,
      envelope,
      "application/octet-stream"
    );
    if (
      !uploaded.key.startsWith(`enrollment-encrypted/${packet.id}/`) ||
      !uploaded.key.endsWith(".bin") ||
      uploaded.key.length > 500
    )
      throw enrollmentError("INTERNAL_SERVER_ERROR");
    // All writes use the same lock; a concurrent submit/profile change cannot replace this manifest.
    assertFamilyLive(app, family);
    if (existing)
      await tx
        .delete(enrollmentDocuments)
        .where(
          and(
            eq(enrollmentDocuments.id, existing.id),
            eq(enrollmentDocuments.packetId, packet.id)
          )
        );
    await tx
      .insert(enrollmentDocuments)
      .values({
        id,
        packetId: packet.id,
        requirementId,
        storageKey: uploaded.key,
        ...validated,
        uploadedAtMs: Date.now(),
      });
    const updated = await updatePacket(tx, packet, {});
    return enrollmentSummary(app, updated, await getDocuments(tx, packet.id));
  });
}
export async function readEnrollmentDocumentBytes(
  doc: Document
): Promise<Buffer> {
  try {
    if (
      !doc.storageKey.startsWith(`enrollment-encrypted/${doc.packetId}/`) ||
      !doc.storageKey.endsWith(".bin") ||
      doc.sizeBytes <= 0 ||
      doc.sizeBytes > ENROLLMENT_MAX_FILE_BYTES
    )
      throw new Error();
    const url = await storageGetSignedUrl(doc.storageKey);
    const response = await fetch(url, {
      signal: AbortSignal.timeout(30000),
      redirect: "error",
    });
    const envelope = await readBoundedEnrollmentResponse(
      response,
      doc.sizeBytes + 32
    );
    const bytes = decryptEnrollmentFile(
      envelope,
      doc.packetId,
      doc.requirementId
    );
    if (
      bytes.length !== doc.sizeBytes ||
      !secureEqual(enrollmentHash(bytes), doc.contentHash)
    )
      throw new Error();
    validateEnrollmentFile(bytes, doc.fileName, doc.mimeType);
    return bytes;
  } catch {
    throw enrollmentError(
      "BAD_REQUEST",
      "A document could not be validated. Please upload it again."
    );
  }
}
async function validateCompletePacket(tx: Executor, packet: Packet) {
  const profile = savedProfile(packet);
  const docs = await getDocuments(tx, packet.id);
  if (!profile || getMissingEnrollmentRequirements(profile, docs).length)
    throw enrollmentError(
      "BAD_REQUEST",
      "Upload all applicable required documents before submitting."
    );
  const allowed = new Set(
    getFullEnrollmentRequirements(profile).map(r => r.id)
  );
  if (
    docs.some(d => !allowed.has(d.requirementId)) ||
    docs.reduce((sum, d) => sum + d.sizeBytes, 0) >
      ENROLLMENT_MAX_TOTAL_BYTES ||
    new Set(docs.map(d => d.contentHash)).size !== docs.length ||
    new Set(docs.map(d => d.requirementId)).size !== docs.length
  )
    throw enrollmentError(
      "BAD_REQUEST",
      "Enrollment documents could not be validated."
    );
  // Re-fetch and authenticate every stored object, sequentially to bound memory; only format/presence,
  // not authenticity or factual document correctness, can be established without human review.
  for (const doc of docs) {
    const bytes = await readEnrollmentDocumentBytes(doc);
    bytes.fill(0);
  }
  return docs;
}
export async function submitEnrollmentPacket(family: EnrollmentFamily) {
  return familyPacket(family, async (tx, app, packet) => {
    if (packet.status === "submitted" || packet.status === "verified")
      return enrollmentSummary(app, packet, await getDocuments(tx, packet.id));
    editable(packet);
    const docs = await validateCompletePacket(tx, packet);
    assertFamilyLive(app, family);
    const updated = await updatePacket(tx, packet, {
      status: "submitted",
      submittedAtMs: Date.now(),
    });
    await tx
      .insert(activityLog)
      .values({
        applicationId: app.id,
        action: "enrollment_submitted",
        performedBy: `enrollment-family:${app.id}`,
        note: `Packet revision ${updated.revision}; document presence and format validated; pending human review.`,
      });
    return enrollmentSummary(app, updated, docs);
  });
}

// Legacy staff cookies retain their existing signing keys/claims; require explicit HS256 and a
// live account lookup. Enrollment JWTs themselves require strict issuer/audience and <=1h life.
export async function authenticateEnrollmentStaff(
  ctx: Pick<TrpcContext, "req" | "user">,
  tx?: Executor
): Promise<EnrollmentStaff | null> {
  const owner = process.env.OWNER_OPEN_ID;
  const staffToken = enrollmentCookie(ctx.req, "staff_session");
  const googleToken = enrollmentCookie(ctx.req, "staff_token");
  if (
    !(
      owner &&
      ctx.user?.role === "admin" &&
      secureEqual(ctx.user.openId, owner)
    ) &&
    !staffToken &&
    !googleToken
  )
    return null;
  const db = tx ?? (await database());
  if (
    owner &&
    ctx.user?.role === "admin" &&
    secureEqual(ctx.user.openId, owner)
  ) {
    const [live] = await db
      .select()
      .from(users)
      .where(eq(users.id, ctx.user.id))
      .limit(1)
      // TiDB rejects LOCK IN SHARE MODE; use its supported current locking read.
      .for("update");
    if (live?.role === "admin" && secureEqual(live.openId, owner))
      return { actor: `manus-admin:${live.id}` };
  }
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  if (staffToken) {
    try {
      const { payload } = await jwtVerify(
        staffToken,
        new TextEncoder().encode(`${secret}_staff`),
        { algorithms: ["HS256"], requiredClaims: ["exp"] }
      );
      if (
        Number.isSafeInteger(payload.staffId) &&
        typeof payload.email === "string" &&
        (payload.role === "admin" || payload.role === "admissions")
      ) {
        const [live] = await db
          .select()
          .from(staffAccounts)
          .where(
            and(
              eq(staffAccounts.id, payload.staffId as number),
              eq(staffAccounts.isActive, true)
            )
          )
          .limit(1)
          .for("update");
        if (
          live &&
          (live.role === "admin" || live.role === "admissions") &&
          live.role === payload.role &&
          secureEqual(
            normalizeEnrollmentEmail(live.email),
            normalizeEnrollmentEmail(payload.email)
          )
        )
          return { actor: `staff:${live.id}` };
      }
    } catch {
      /* No token or account details in errors. */
    }
  }
  if (googleToken) {
    try {
      const { payload } = await jwtVerify(
        googleToken,
        new TextEncoder().encode(secret),
        {
          algorithms: ["HS256"],
          requiredClaims: ["exp", "iat"],
          maxTokenAge: "12h",
        }
      );
      if (
        payload.loginMethod === "google" &&
        Number.isSafeInteger(payload.id) &&
        payload.role === "admin" &&
        typeof payload.email === "string"
      ) {
        const [live] = await db
          .select()
          .from(adminGoogleAccounts)
          .where(
            and(
              eq(adminGoogleAccounts.id, payload.id as number),
              eq(adminGoogleAccounts.isActive, true)
            )
          )
          .limit(1)
          .for("update");
        if (
          live?.role === "admin" &&
          secureEqual(
            normalizeEnrollmentEmail(live.email),
            normalizeEnrollmentEmail(payload.email)
          )
        )
          return { actor: `google-admin:${live.id}` };
      }
    } catch {
      /* Fail closed. */
    }
  }
  return null;
}
export async function requireEnrollmentStaff(
  ctx: Pick<TrpcContext, "req" | "user">,
  tx?: Executor
) {
  const identity = await authenticateEnrollmentStaff(ctx, tx);
  if (!identity)
    throw enrollmentError("FORBIDDEN", "Admissions access required.");
  return identity;
}
export async function staffGetEnrollmentPacket(
  ctx: TrpcContext,
  applicationId: number
): Promise<EnrollmentPacketSummary | null> {
  await requireEnrollmentStaff(ctx);
  return withTransaction(async tx => {
    const [app] = await tx
      .select()
      .from(applications)
      .where(activeApplication(applicationId))
      .limit(1)
      .for("update");
    await requireEnrollmentStaff(ctx, tx);
    if (!app) return null;
    const packet = await lockPacket(tx, app.id);
    return packet
      ? enrollmentSummary(app, packet, await getDocuments(tx, packet.id))
      : null;
  });
}
export async function staffReviewEnrollmentPacket(
  ctx: TrpcContext,
  input: {
    applicationId: number;
    status: "changes_requested" | "verified";
    note: string;
  }
) {
  await requireEnrollmentStaff(ctx);
  return withTransaction(async tx => {
    const app = await lockApplication(tx, input.applicationId);
    const staff = await requireEnrollmentStaff(ctx, tx);
    const packet = await lockPacket(tx, app.id);
    const canReview = packet && (packet.status === "submitted" ||
      (input.status === "changes_requested" && packet.status === "verified"));
    if (!canReview)
      throw enrollmentError(
        "CONFLICT",
        "Only submitted files can be verified; corrections can reopen verified files."
      );
    const docs =
      input.status === "verified"
        ? await validateCompletePacket(tx, packet)
        : await getDocuments(tx, packet.id);
    await requireEnrollmentStaff(ctx, tx);
    const updated = await updatePacket(tx, packet, {
      status: input.status,
      reviewNote: input.note.trim(),
      reviewedAtMs: Date.now(),
      reviewedBy: staff.actor,
    });
    await tx
      .insert(activityLog)
      .values({
        applicationId: app.id,
        action: `enrollment_${input.status}`,
        performedBy: staff.actor,
        note: `Packet revision ${updated.revision}; human enrollment document review recorded.`,
      });
    return enrollmentSummary(app, updated, docs);
  });
}
export async function downloadEnrollmentDocument(
  ctx: TrpcContext,
  documentId: string
) {
  const family = await authenticateEnrollmentFamily(ctx.req);
  const staff = await authenticateEnrollmentStaff(ctx);
  if (!family && !staff)
    throw enrollmentError(
      "UNAUTHORIZED",
      "Please verify enrollment access again."
    );
  return withTransaction(async tx => {
    const [found] = await tx
      .select()
      .from(enrollmentDocuments)
      .where(eq(enrollmentDocuments.id, documentId))
      .limit(1);
    if (!found) throw enrollmentError("NOT_FOUND", "Document is unavailable.");
    const [packetFound] = await tx
      .select()
      .from(enrollmentPackets)
      .where(eq(enrollmentPackets.id, found.packetId))
      .limit(1);
    if (!packetFound)
      throw enrollmentError("NOT_FOUND", "Document is unavailable.");
    const owningFamily =
      family?.applicationId === packetFound.applicationId ? family : null;
    if (!owningFamily && !staff)
      throw enrollmentError("NOT_FOUND", "Document is unavailable.");
    const app = await lockApplication(tx, packetFound.applicationId);
    if (owningFamily) assertFamilyLive(app, owningFamily);
    else await requireEnrollmentStaff(ctx, tx);
    const packet = await lockPacket(tx, app.id);
    const [doc] = await tx
      .select()
      .from(enrollmentDocuments)
      .where(
        and(
          eq(enrollmentDocuments.id, documentId),
          eq(enrollmentDocuments.packetId, packet!.id)
        )
      )
      .limit(1)
      .for("update");
    if (!doc) throw enrollmentError("NOT_FOUND", "Document is unavailable.");
    const bytes = await readEnrollmentDocumentBytes(doc);
    if (owningFamily) assertFamilyLive(app, owningFamily);
    else await requireEnrollmentStaff(ctx, tx);
    return { bytes, fileName: doc.fileName, mimeType: doc.mimeType };
  });
}
