import { beforeEach, describe, expect, it, vi } from "vitest";
import { issueStaffSession } from "./staffSessionSecurity";
import { randomUUID } from "node:crypto";
import type { Request } from "express";
import type { TrpcContext } from "./_core/context";
import { enrollmentTestDb } from "./enrollmentTestDb";
import {
  getFullEnrollmentRequirements,
  type EnrollmentProfile,
} from "../shared/fullEnrollment";
import {
  decryptEnrollmentFile,
  enrollmentCodeHash,
  enrollmentHash,
  signEnrollmentSession,
} from "./enrollmentSecurity";
const mocks = vi.hoisted(() => ({
  getDb: vi.fn(),
  sendEmail: vi.fn(),
  put: vi.fn(),
  getUrl: vi.fn(),
}));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
vi.mock("./emailService", () => ({ sendEmail: mocks.sendEmail }));
vi.mock("./storage", () => ({
  storagePut: mocks.put,
  storageGetSignedUrl: mocks.getUrl,
}));
import {
  authenticateEnrollmentFamily,
  authenticateEnrollmentStaff,
  downloadEnrollmentDocument,
  getEnrollmentMine,
  removeEnrollmentDocument,
  requestEnrollmentAccess,
  requireEnrollmentFamily,
  saveEnrollmentProfile,
  staffGetEnrollmentPacket,
  staffReviewEnrollmentPacket,
  submitEnrollmentPacket,
  uploadEnrollmentDocument,
  verifyEnrollmentAccess,
} from "./enrollmentService";
import { enrollmentRouter } from "./enrollmentRouter";
let store: ReturnType<typeof enrollmentTestDb>;
let objects: Map<string, Buffer>;
const profile: EnrollmentProfile = {
  schoolLevel: "maternal",
  transfersFromOtherSystem: false,
  uadySecondOrThirdYear: false,
  externalPsychologicalSupport: false,
};
const request = (cookie = "") =>
  ({
    headers: { host: "school.test", origin: "https://school.test", cookie },
    protocol: "https",
    socket: { remoteAddress: randomUUID() },
  }) as Request;
const family = (applicationId = 1) => ({
  applicationId,
  email: "family@example.test",
  expiresAtMs: Date.now() + 3600000,
});
const pdf = (value = "sample") =>
  Buffer.from(
    `%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n% ${value}\n%%EOF\n`
  );
const app = (id = 1) => ({
  id,
  leadId: `TEST-${id}`,
  parentEmail: " Family@EXAMPLE.test ",
  studentFirstName: "Mock",
  studentLastName: "Student",
  isDeleted: false,
  isArchived: false,
  status: "prospective",
});
const context = (req = request()) =>
  ({
    req,
    res: { setHeader: vi.fn(), cookie: vi.fn(), clearCookie: vi.fn() },
    user: null,
  }) as unknown as TrpcContext;
async function familyRequest(applicationId = 1) {
  return request(
    `enrollment_session=${await signEnrollmentSession(applicationId, "family@example.test")}`
  );
}
async function draft() {
  return saveEnrollmentProfile(family(), profile);
}
async function complete() {
  await draft();
  let packet;
  for (const row of getFullEnrollmentRequirements(profile))
    packet = await uploadEnrollmentDocument(
      family(),
      row.id,
      pdf(row.id),
      `${row.id}.pdf`,
      "application/pdf"
    );
  return packet!;
}
async function staffContext(
  role: "admin" | "teacher" | "admissions" = "admissions",
  active = true
) {
  const account = {
    id: 22, name: "Synthetic Enrollment Staff", role, email: "staff@example.test",
    passwordHash: "synthetic-hash", isActive: active, sessionVersion: 0,
  };
  store.data.staff_accounts.push(account);
  const token = await issueStaffSession({ ...account, isActive: true } as any, "staff");
  return context(request(`staff_session=${token}`));
}
beforeEach(() => {
  vi.clearAllMocks();
  process.env.JWT_SECRET = "isolated-mocked-enrollment-secret";
  process.env.OWNER_OPEN_ID = "mock-owner";
  store = enrollmentTestDb();
  objects = new Map();
  mocks.getDb.mockResolvedValue(store.db);
  mocks.sendEmail.mockResolvedValue({ success: true });
  mocks.put.mockImplementation(async (key: string, bytes: Buffer) => {
    const actual = key.replace(/\.bin$/, `_helper-${randomUUID()}.bin`);
    objects.set(actual, Buffer.from(bytes));
    return { key: actual, url: `/public-NEVER-RETURN/${actual}` };
  });
  mocks.getUrl.mockImplementation(
    async (key: string) => `https://mock-storage.test/${key}`
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const key = new URL(url).pathname.slice(1);
      return objects.has(key)
        ? new Response(objects.get(key))
        : new Response(null, { status: 404 });
    })
  );
  store.data.applications.push(app());
});

describe("enrollment access verification", () => {
  it("returns null without enrollment authentication and never creates a packet", async () => {
    expect(await getEnrollmentMine(request())).toBeNull();
    expect(mocks.getDb).not.toHaveBeenCalled();
    expect(store.data.enrollment_packets).toHaveLength(0);
    expect(await enrollmentRouter.createCaller(context()).getMine()).toBeNull();
  });
  it("returns a synthetic generic challenge for unknown or mismatched applicants without email or DB inserts", async () => {
    for (const input of [
      {
        leadId: "UNKNOWN",
        email: "family@example.test",
        language: "en" as const,
      },
      {
        leadId: "TEST-1",
        email: "wrong@example.test",
        language: "en" as const,
      },
    ]) {
      const result = await requestEnrollmentAccess(request(), input);
      expect(result).toMatchObject({ sent: true });
      expect(result.challengeId).toMatch(/^[0-9a-f-]{36}$/);
    }
    expect(mocks.sendEmail).not.toHaveBeenCalled();
    expect(store.data.enrollment_access_challenges).toHaveLength(0);
    await expect(
      verifyEnrollmentAccess(request(), {
        challengeId: randomUUID(),
        code: "123456",
      })
    ).rejects.toThrow("invalid or expired");
  });
  it("sends the real OTP only via email, normalizes the saved email, and consumes codes exactly once", async () => {
    const result = await requestEnrollmentAccess(request(), {
      leadId: " test-1 ",
      email: " FAMILY@Example.test ",
      language: "es",
    });
    const email = mocks.sendEmail.mock.calls[0][0];
    const code = email.html.match(/<strong>(\d{6})<\/strong>/)[1];
    expect(email.to).toBe("family@example.test");
    expect(store.data.email_logs).toBeUndefined();
    expect(
      JSON.stringify(store.data.enrollment_access_challenges)
    ).not.toContain(code);
    const token = await verifyEnrollmentAccess(request(), {
      challengeId: result.challengeId,
      code,
    });
    expect(
      await authenticateEnrollmentFamily(request(`enrollment_session=${token}`))
    ).toMatchObject({ applicationId: 1, email: "family@example.test" });
    await expect(
      verifyEnrollmentAccess(request(), {
        challengeId: result.challengeId,
        code,
      })
    ).rejects.toThrow("invalid or expired");
    expect(store.locks).toContain("applications");
    expect(store.locks).toContain("enrollment_access_challenges");
    expect(store.data.enrollment_packets).toHaveLength(0);
  });
  it("persists actual known delivery failure fail-closed without claiming sent", async () => {
    mocks.sendEmail.mockResolvedValue({
      success: false,
      error: "provider SECRET details",
    });
    await expect(
      requestEnrollmentAccess(request(), {
        leadId: "TEST-1",
        email: "family@example.test",
        language: "en",
      })
    ).rejects.toThrow("could not be delivered");
    const challenge = store.data.enrollment_access_challenges[0];
    expect(challenge.consumedAtMs).not.toBeNull();
    const code = mocks.sendEmail.mock.calls[0][0].html.match(
      /<strong>(\d{6})<\/strong>/
    )[1];
    await expect(
      verifyEnrollmentAccess(request(), { challengeId: challenge.id, code })
    ).rejects.toThrow("invalid or expired");
    const next = await requestEnrollmentAccess(request(), {
      leadId: "TEST-1",
      email: "family@example.test",
      language: "en",
    });
    expect(next.sent).toBe(true);
    expect(mocks.sendEmail).toHaveBeenCalledTimes(1);
  });
  it("persists wrong attempts even when verification rejects, stopping at five", async () => {
    const id = randomUUID(),
      now = Date.now();
    store.data.enrollment_access_challenges.push({
      id,
      applicationId: 1,
      codeHash: enrollmentCodeHash(id, 1, "family@example.test", "654321"),
      attempts: 0,
      createdAtMs: now,
      expiresAtMs: now + 600000,
      consumedAtMs: null,
    });
    for (let i = 0; i < 5; i++)
      await expect(
        verifyEnrollmentAccess(request(), { challengeId: id, code: "000000" })
      ).rejects.toThrow("invalid or expired");
    expect(store.data.enrollment_access_challenges[0].attempts).toBe(5);
    await expect(
      verifyEnrollmentAccess(request(), { challengeId: id, code: "654321" })
    ).rejects.toThrow();
  });
  it("enforces persistent application hourly cooldown independent of requesting IP", async () => {
    for (let i = 0; i < 5; i++)
      store.data.enrollment_access_challenges.push({
        id: randomUUID(),
        applicationId: 1,
        createdAtMs: Date.now() - 120000 - i * 70000,
        attempts: 0,
        consumedAtMs: Date.now(),
        expiresAtMs: Date.now(),
      });
    expect(
      (
        await requestEnrollmentAccess(request(), {
          leadId: "TEST-1",
          email: "family@example.test",
          language: "en",
        })
      ).sent
    ).toBe(true);
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });
  it("invalidates pending codes when the stored email changes and rejects expired codes", async () => {
    const id = randomUUID(),
      now = Date.now();
    store.data.enrollment_access_challenges.push({
      id,
      applicationId: 1,
      codeHash: enrollmentCodeHash(id, 1, "family@example.test", "123456"),
      attempts: 0,
      createdAtMs: now,
      expiresAtMs: now + 600000,
      consumedAtMs: null,
    });
    store.data.applications[0].parentEmail = "different@example.test";
    await expect(
      verifyEnrollmentAccess(request(), { challengeId: id, code: "123456" })
    ).rejects.toThrow("invalid or expired");
    store.data.applications[0].parentEmail = "family@example.test";
    store.data.enrollment_access_challenges[0].expiresAtMs = Date.now() - 1;
    await expect(
      verifyEnrollmentAccess(request(), { challengeId: id, code: "123456" })
    ).rejects.toThrow("invalid or expired");
  });
  it("invalidates access immediately for changed parent email or deleted/archived application", async () => {
    const req = await familyRequest();
    for (const change of [
      { parentEmail: "different@example.test" },
      { isDeleted: true },
      { isArchived: true },
    ]) {
      Object.assign(store.data.applications[0], app(), change);
      expect(await authenticateEnrollmentFamily(req)).toBeNull();
      await expect(requireEnrollmentFamily(req)).rejects.toThrow(
        "verify enrollment access again"
      );
    }
    await expect(saveEnrollmentProfile(family(), profile)).rejects.toThrow();
  });
});
describe("enrollment authoritative manifest and states", () => {
  it("creates a draft only after verification and exposes no storage keys or hashes", async () => {
    const packet = await getEnrollmentMine(await familyRequest());
    expect(packet).toMatchObject({
      status: "draft",
      profile: null,
      ready: false,
      documents: [],
    });
    expect(store.data.enrollment_packets).toHaveLength(1);
    expect(store.locks).toEqual([
      "identity_sessions", // issuance
      "identity_sessions", // request validation
      "applications",
      "enrollment_packets",
      "enrollment_packets",
      "enrollment_documents",
    ]);
  });
  it("requires an explicit valid saved profile and applicable upload category", async () => {
    await expect(
      uploadEnrollmentDocument(
        family(),
        "curp",
        pdf(),
        "a.pdf",
        "application/pdf"
      )
    ).rejects.toThrow("not applicable");
    await draft();
    await expect(
      uploadEnrollmentDocument(
        family(),
        "english-approval",
        pdf(),
        "a.pdf",
        "application/pdf"
      )
    ).rejects.toThrow("not applicable");
    await expect(
      enrollmentRouter
        .createCaller(context(await familyRequest()))
        .saveProfile({ schoolLevel: "maternal" } as any)
    ).rejects.toThrow();
    expect(mocks.put).not.toHaveBeenCalled();
  });
  it("stores only encrypted .bin objects, saves the helper-returned key and returns only document DTOs", async () => {
    await draft();
    const packet = await uploadEnrollmentDocument(
      family(),
      "curp",
      pdf(),
      "../../Family.pdf",
      "application/pdf"
    );
    expect(mocks.put.mock.calls[0][0]).toMatch(
      /^enrollment-encrypted\/.*\.bin$/
    );
    expect(mocks.put.mock.calls[0][2]).toBe("application/octet-stream");
    const doc = store.data.enrollment_documents[0];
    expect(doc.storageKey).toContain("_helper-");
    expect(doc.storageKey).not.toBe(mocks.put.mock.calls[0][0]);
    expect(
      decryptEnrollmentFile(
        objects.get(doc.storageKey)!,
        doc.packetId,
        doc.requirementId
      )
    ).toEqual(pdf());
    expect(JSON.stringify(packet)).not.toContain("storageKey");
    expect(JSON.stringify(packet)).not.toContain("contentHash");
    expect(JSON.stringify(packet)).not.toContain("public-NEVER-RETURN");
    expect(packet.documents[0].fileName).toBe("Family.pdf");
  });
  it("rejects reuse across different slots and deduplicates verified same-slot retries", async () => {
    await draft();
    const one = await uploadEnrollmentDocument(
      family(),
      "curp",
      pdf(),
      "a.pdf",
      "application/pdf"
    );
    await expect(
      uploadEnrollmentDocument(
        family(),
        "birth-certificate",
        pdf(),
        "b.pdf",
        "application/pdf"
      )
    ).rejects.toThrow("different document");
    const retry = await uploadEnrollmentDocument(
      family(),
      "curp",
      pdf(),
      "c.pdf",
      "application/pdf"
    );
    expect(retry.revision).toBe(one.revision);
    expect(retry.documents[0].id).toBe(one.documents[0].id);
    expect(mocks.put).toHaveBeenCalledTimes(1);
  });
  it("replaces an upload atomically, removes stale nonapplicable slots on profile change, and prevents cross-packet deletion", async () => {
    await draft();
    const before = await uploadEnrollmentDocument(
      family(),
      "vaccination-record",
      pdf("first"),
      "a.pdf",
      "application/pdf"
    );
    const after = await uploadEnrollmentDocument(
      family(),
      "vaccination-record",
      pdf("replacement"),
      "a.pdf",
      "application/pdf"
    );
    expect(after.documents).toHaveLength(1);
    expect(after.documents[0].id).not.toBe(before.documents[0].id);
    await expect(
      removeEnrollmentDocument(family(), randomUUID())
    ).rejects.toThrow("unavailable");
    const changed = await saveEnrollmentProfile(family(), {
      ...profile,
      schoolLevel: "primary",
    });
    expect(changed.documents).toHaveLength(0);
  });
  it("rejects incomplete submit using saved profile regardless of client consents", async () => {
    await draft();
    await expect(submitEnrollmentPacket(family())).rejects.toThrow(
      "all applicable required"
    );
    const caller = enrollmentRouter.createCaller(
      context(await familyRequest())
    );
    await expect(
      caller.submit({ confirmAccurate: false, consentToReview: true } as any)
    ).rejects.toThrow();
    expect(store.data.enrollment_packets[0].status).toBe("draft");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("computes conditional requirements from the saved preparatory profile and enforces the 100MB total cap", async () => {
    const prep: EnrollmentProfile = {
      schoolLevel: "preparatory",
      transfersFromOtherSystem: true,
      uadySecondOrThirdYear: true,
      externalPsychologicalSupport: true,
    };
    const packet = await saveEnrollmentProfile(family(), prep);
    expect(packet.missingRequirementIds).toEqual(
      expect.arrayContaining([
        "study-revalidation",
        "english-approval",
        "computing-approval",
        "psychology-report",
      ])
    );
    await expect(submitEnrollmentPacket(family())).rejects.toThrow(
      "all applicable required"
    );
    await uploadEnrollmentDocument(
      family(),
      "curp",
      pdf("first"),
      "a.pdf",
      "application/pdf"
    );
    const doc = store.data.enrollment_documents[0];
    doc.sizeBytes = 100 * 1024 * 1024;
    await expect(
      uploadEnrollmentDocument(
        family(),
        "birth-certificate",
        pdf("second"),
        "b.pdf",
        "application/pdf"
      )
    ).rejects.toThrow("total document size");
    expect(mocks.put).toHaveBeenCalledTimes(1);
  });
  it("refetches/decrypts/hash-checks all required objects, commits submitted idempotently, and never changes application status", async () => {
    const ready = await complete();
    expect(ready.ready).toBe(true);
    const submitted = await submitEnrollmentPacket(family());
    expect(submitted.status).toBe("submitted");
    expect(submitted.submittedAtMs).toBeTypeOf("number");
    expect(fetch).toHaveBeenCalledTimes(ready.documents.length);
    expect((await submitEnrollmentPacket(family())).revision).toBe(
      submitted.revision
    );
    expect(store.data.applications[0].status).toBe("prospective");
    expect(store.writes).not.toContain("update:applications");
    expect(store.data.activity_log.map(x => x.action)).toEqual([
      "enrollment_submitted",
    ]);
    await expect(saveEnrollmentProfile(family(), profile)).rejects.toThrow(
      "read-only"
    );
    await expect(
      removeEnrollmentDocument(family(), submitted.documents[0].id)
    ).rejects.toThrow("read-only");
    await expect(
      uploadEnrollmentDocument(
        family(),
        "curp",
        pdf("new"),
        "a.pdf",
        "application/pdf"
      )
    ).rejects.toThrow("read-only");
  });
  it.each(["missing", "tampered", "wronghash", "wrongcontext"])(
    "rejects %s managed object integrity without a submitted state",
    async mode => {
      await complete();
      const doc = store.data.enrollment_documents[0];
      if (mode === "missing") objects.delete(doc.storageKey);
      if (mode === "tampered") objects.get(doc.storageKey)![33] ^= 1;
      if (mode === "wronghash") doc.contentHash = "0".repeat(64);
      if (mode === "wrongcontext") doc.requirementId = "curp";
      await expect(submitEnrollmentPacket(family())).rejects.toThrow();
      expect(store.data.enrollment_packets[0].status).toBe("draft");
      expect(store.data.activity_log).toHaveLength(0);
    }
  );
  it("serializes concurrent submit and removal, leaving an intact submitted manifest", async () => {
    const ready = await complete();
    const results = await Promise.allSettled([
      submitEnrollmentPacket(family()),
      removeEnrollmentDocument(family(), ready.documents[0].id),
    ]);
    expect(results[0].status).toBe("fulfilled");
    expect(results[1].status).toBe("rejected");
    expect(store.data.enrollment_packets[0].status).toBe("submitted");
    expect(store.data.enrollment_documents).toHaveLength(
      ready.documents.length
    );
  });
});
describe("enrollment staff and downloads", () => {
  it("allows live admissions/admin and rejects teacher, deactivated and role-changed cookies", async () => {
    const admissions = await staffContext();
    expect(await authenticateEnrollmentStaff(admissions)).toEqual({
      actor: "staff:22",
    });
    store.data.staff_accounts[0].isActive = false;
    expect(await authenticateEnrollmentStaff(admissions)).toBeNull();
    store.data.staff_accounts[0].isActive = true;
    store.data.staff_accounts[0].role = "teacher";
    expect(await authenticateEnrollmentStaff(admissions)).toBeNull();
    await expect(staffGetEnrollmentPacket(admissions, 1)).rejects.toThrow(
      "Admissions access"
    );
  });
  it("permits only live owner Manus admin rather than arbitrary OAuth admins", async () => {
    const ctx = context();
    ctx.user = { id: 44, openId: "mock-owner", role: "admin" } as any;
    store.data.users.push({ id: 44, openId: "mock-owner", role: "admin" });
    expect(await authenticateEnrollmentStaff(ctx)).toEqual({
      actor: "manus-admin:44",
    });
    ctx.user!.openId = "other-admin";
    expect(await authenticateEnrollmentStaff(ctx)).toBeNull();
  });
  it("keeps submitted, changes_requested and verified distinct; reviews are safely audited without copying review notes into activity", async () => {
    const ctx = await staffContext();
    expect(await staffGetEnrollmentPacket(ctx, 1)).toBeNull();
    await complete();
    await submitEnrollmentPacket(family());
    const changed = await staffReviewEnrollmentPacket(ctx, {
      applicationId: 1,
      status: "changes_requested",
      note: "  Please replace the unclear record.  ",
    });
    expect(changed.status).toBe("changes_requested");
    expect(changed.reviewNote).toBe("Please replace the unclear record.");
    expect(JSON.stringify(store.data.activity_log)).not.toContain(
      "unclear record"
    );
    await saveEnrollmentProfile(family(), profile);
    await submitEnrollmentPacket(family());
    const verified = await staffReviewEnrollmentPacket(ctx, {
      applicationId: 1,
      status: "verified",
      note: "Reviewed by admissions.",
    });
    expect(verified.status).toBe("verified");
    expect(store.data.applications[0].status).toBe("prospective");
    await expect(saveEnrollmentProfile(family(), profile)).rejects.toThrow(
      "read-only"
    );
    await expect(
      staffReviewEnrollmentPacket(ctx, {
        applicationId: 1,
        status: "verified",
        note: "",
      })
    ).rejects.toThrow("Only submitted");
  });
  it("allows authorized staff to reopen a verified file for corrections but requires complete resubmission", async () => {
    const ctx = await staffContext();
    await complete();
    await submitEnrollmentPacket(family());
    await staffReviewEnrollmentPacket(ctx, { applicationId: 1, status: "verified", note: "Reviewed." });
    const reopened = await staffReviewEnrollmentPacket(ctx, { applicationId: 1, status: "changes_requested", note: "Please replace the unclear scan." });
    expect(reopened.status).toBe("changes_requested");
    expect(reopened.reviewNote).toBe("Please replace the unclear scan.");
    await expect(saveEnrollmentProfile(family(), profile)).resolves.toMatchObject({ status: "changes_requested" });
    await expect(staffReviewEnrollmentPacket(ctx, { applicationId: 1, status: "verified", note: "" })).rejects.toThrow("Only submitted");
    expect((await submitEnrollmentPacket(family())).status).toBe("submitted");
    expect(store.data.applications[0].status).toBe("prospective");
  });
  it("rejects staff verification for draft or incomplete submitted packets", async () => {
    const ctx = await staffContext();
    await draft();
    await expect(
      staffReviewEnrollmentPacket(ctx, {
        applicationId: 1,
        status: "verified",
        note: "",
      })
    ).rejects.toThrow("Only submitted");
    store.data.enrollment_packets[0].status = "submitted";
    await expect(
      staffReviewEnrollmentPacket(ctx, {
        applicationId: 1,
        status: "verified",
        note: "",
      })
    ).rejects.toThrow("all applicable required");
  });
  it("downloads decrypted documents only to the owning family or live admissions staff", async () => {
    const ready = await complete();
    const doc = ready.documents[0];
    const download = await downloadEnrollmentDocument(
      context(await familyRequest()),
      doc.id
    );
    expect(enrollmentHash(download.bytes)).toBe(
      store.data.enrollment_documents[0].contentHash
    );
    store.data.applications.push(app(2));
    await expect(
      downloadEnrollmentDocument(context(await familyRequest(2)), doc.id)
    ).rejects.toThrow("unavailable");
    await expect(downloadEnrollmentDocument(context(), doc.id)).rejects.toThrow(
      "verify enrollment access"
    );
    expect(
      (await downloadEnrollmentDocument(await staffContext(), doc.id)).bytes
    ).toEqual(download.bytes);
  });
  it("rejects cross-origin state-changing procedures before any database/email calls and sanitizes internal errors", async () => {
    const ctx = context();
    ctx.req.headers.origin = "https://attacker.test";
    await expect(
      enrollmentRouter
        .createCaller(ctx)
        .requestAccess({
          leadId: "TEST-1",
          email: "family@example.test",
          language: "en",
        })
    ).rejects.toThrow("Same-origin");
    expect(mocks.getDb).not.toHaveBeenCalled();
    const authenticatedContext = context(await familyRequest());
    // Validate the durable session, then inject the application query failure.
    // Minting a token after making DB unavailable would fail before the route.
    mocks.getDb.mockResolvedValueOnce(store.db).mockRejectedValue(
      new Error("DB contains SECRET family details")
    );
    await expect(
      enrollmentRouter.createCaller(authenticatedContext).getMine()
    ).rejects.toThrow("Enrollment request could not be completed.");
  });
});


describe("international enrollment saved-profile requirements", () => {
  it.each([
    ["USA", "passport", "student-passport"],
    ["USA", "permanent-resident-card", "student-resident-card"],
    ["Canada", "passport", "student-passport"],
    ["Canada", "permanent-resident-card", "student-resident-card"],
  ] as const)("protects %s %s applicability and complete submission", async (countryOfOrigin, identityDocument, category) => {
    const international: EnrollmentProfile = { ...profile, countryOfOrigin, identityDocument };
    store.data.applications[0].country = countryOfOrigin;
    const saved = await saveEnrollmentProfile(family(), international);
    expect(saved.countryOfOrigin).toBe(countryOfOrigin);
    expect(saved.profile).toEqual(international);
    expect(saved.missingRequirementIds).toContain(category);
    expect(saved.missingRequirementIds).toContain("guardian-government-id");
    for (const rejected of ["curp", "guardian-ine", category === "student-passport" ? "student-resident-card" : "student-passport"]) {
      await expect(uploadEnrollmentDocument(family(), rejected, pdf(rejected), "synthetic.pdf", "application/pdf")).rejects.toThrow("not applicable");
    }
    expect(mocks.put).not.toHaveBeenCalled();
    await expect(submitEnrollmentPacket(family())).rejects.toThrow("all applicable required");
    let ready = saved;
    for (const row of getFullEnrollmentRequirements(international)) ready = await uploadEnrollmentDocument(family(), row.id, pdf(row.id), `${row.id}.pdf`, "application/pdf");
    expect(ready.ready).toBe(true);
    const submitted = await submitEnrollmentPacket(family());
    expect(submitted.status).toBe("submitted");
    expect(fetch).toHaveBeenCalledTimes(ready.documents.length);
    expect(store.data.applications[0].status).toBe("prospective");
    expect(store.writes).not.toContain("update:applications");
    expect(JSON.stringify(submitted)).not.toContain("storageKey");
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });
  it("replaces legacy Mexican slots when changing to a saved international profile", async () => {
    await draft();
    for (const id of ["curp", "guardian-ine", "birth-certificate"]) await uploadEnrollmentDocument(family(), id, pdf(id), `${id}.pdf`, "application/pdf");
    const changed = await saveEnrollmentProfile(family(), { ...profile, countryOfOrigin: "USA", identityDocument: "passport" });
    expect(changed.documents.map(row => row.requirementId)).toEqual(["birth-certificate"]);
    expect(changed.missingRequirementIds).toContain("student-passport");
    expect(changed.missingRequirementIds).toContain("guardian-government-id");
    expect(changed.ready).toBe(false);
    expect(store.data.enrollment_documents.map(row => row.requirementId)).not.toContain("curp");
  });
  it("keeps common files but invalidates the previous identity alternative on a saved switch", async () => {
    await saveEnrollmentProfile(family(), { ...profile, countryOfOrigin: "Canada", identityDocument: "passport" });
    for (const id of ["student-passport", "guardian-government-id"]) await uploadEnrollmentDocument(family(), id, pdf(id), `${id}.pdf`, "application/pdf");
    const changed = await saveEnrollmentProfile(family(), { ...profile, countryOfOrigin: "Canada", identityDocument: "permanent-resident-card" });
    expect(changed.documents.map(row => row.requirementId)).toEqual(["guardian-government-id"]);
    expect(changed.missingRequirementIds).toContain("student-resident-card");
    await expect(uploadEnrollmentDocument(family(), "student-passport", pdf("old"), "synthetic.pdf", "application/pdf")).rejects.toThrow("not applicable");
    expect(changed.ready).toBe(false);
  });
  it("passes existing application origin only in the authenticated summary without changing legacy profiles", async () => {
    store.data.applications[0].country = "Canada";
    const empty = await getEnrollmentMine(await familyRequest());
    expect(empty?.countryOfOrigin).toBe("Canada");
    expect(empty?.profile).toBeNull();
    const legacy = await draft();
    expect(legacy.profile?.countryOfOrigin).toBeUndefined();
    expect(legacy.missingRequirementIds).toContain("curp");
    expect(await getEnrollmentMine(request())).toBeNull();
  });
});
