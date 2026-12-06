import { createHash } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, asc, eq, sql } from "drizzle-orm";
import { convert } from "html-to-text";
import {
  Resend,
  type ErrorResponse,
  type GetReceivingEmailResponseSuccess,
  type ListReceivingEmail,
} from "resend";
import { applications, emailLogs } from "../drizzle/schema";
import {
  schoolEmailReplies,
  type SchoolEmailReply,
  type InsertSchoolEmailReply,
} from "../drizzle/schoolEmailSchema";
import type { TrpcContext } from "./_core/context";
import { requireAcademyAccessOrigin } from "./academyAccessSecurity";
import { getDb } from "./db";
import { buildHtmlEmail } from "./emailService";
import { requireEnrollmentStaff } from "./enrollmentService";

export const SCHOOL_EMAIL_ADDRESSES = [
  "admissions@universaloneacademy.com",
  "contact@universaloneacademy.com",
] as const;
export type SchoolMailbox = "all" | "admissions" | "contact";
type SchoolAddress = (typeof SCHOOL_EMAIL_ADDRESSES)[number];
type Database = NonNullable<Awaited<ReturnType<typeof getDb>>>;
type Executor = Pick<Database, "select" | "insert" | "update">;
type Received = GetReceivingEmailResponseSuccess;
type RecipientFields = {
  to?: unknown;
  cc?: unknown;
  bcc?: unknown;
  received_for?: unknown;
};
type SendPayload = Parameters<Resend["emails"]["send"]>[0];
export type ReplyResult = {
  state: "accepted" | "failed" | "pending";
  messageId?: string;
  error?: string;
};
export const SCHOOL_REPLY_RETRY_WINDOW_MS = 23 * 60 * 60 * 1000;
const PENDING_ERROR =
  "Provider acceptance is uncertain. Retry only this saved request within 23 hours; do not create another reply. Otherwise staff must review provider history.";
const EXPIRED_ERROR =
  "This pending reply is outside the safe 23-hour retry window. Staff must review Resend history before sending anything else (provider idempotency expires after 24 hours).";

function fail(
  code:
    | "BAD_REQUEST"
    | "NOT_FOUND"
    | "PRECONDITION_FAILED"
    | "INTERNAL_SERVER_ERROR"
    | "CONFLICT",
  message: string
): never {
  throw new TRPCError({ code, message });
}
async function authorize(ctx: TrpcContext, mutation = false) {
  ctx.res.setHeader("Cache-Control", "private, no-store");
  const identity = await requireEnrollmentStaff(ctx);
  if (mutation) requireAcademyAccessOrigin(ctx.req);
  return identity;
}
async function database() {
  const db = await getDb();
  if (!db)
    fail(
      "PRECONDITION_FAILED",
      "School reply storage is temporarily unavailable."
    );
  return db;
}
function provider() {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key)
    fail(
      "PRECONDITION_FAILED",
      "The website Resend credential is not configured."
    );
  return new Resend(key);
}

/** Conservative, anchored single-mailbox parser. No lists, controls, comments or injection. */
export function parseSchoolEmailAddress(value: unknown): string | null {
  if (
    typeof value !== "string" ||
    value.length > 512 ||
    /[\x00-\x1f\x7f,;\\]/.test(value)
  )
    return null;
  const trimmed = value.trim();
  const angle = /^(?:[^<>@]*\s)?<([^<>]+)>$/.exec(trimmed);
  const candidate = angle ? angle[1] : trimmed;
  if (candidate.length > 254 || /[<>\s]/.test(candidate)) return null;
  const parts = candidate.split("@");
  if (parts.length !== 2) return null;
  const [local, domain] = parts;
  if (
    !local ||
    local.length > 64 ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..") ||
    !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)
  )
    return null;
  if (
    !domain ||
    domain.length > 253 ||
    !domain.includes(".") ||
    !domain
      .split(".")
      .every(
        label =>
          label.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)
      )
  )
    return null;
  return candidate.toLowerCase();
}
function emailArray(value: unknown): string[] {
  const values = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? [value]
      : [];
  return Array.from(
    new Set(
      values
        .map(parseSchoolEmailAddress)
        .filter((email): email is string => email !== null)
    )
  );
}
export function schoolMessageMailboxes(
  message: RecipientFields
): SchoolAddress[] {
  const recipients = new Set(
    [message.to, message.cc, message.bcc, message.received_for].flatMap(
      emailArray
    )
  );
  return SCHOOL_EMAIL_ADDRESSES.filter(address => recipients.has(address));
}
function scopedMailbox(
  message: RecipientFields,
  mailbox: SchoolMailbox = "all"
): SchoolAddress | null {
  const allowed = schoolMessageMailboxes(message);
  if (mailbox === "all") return allowed[0] ?? null;
  const requested = `${mailbox}@universaloneacademy.com` as SchoolAddress;
  return allowed.includes(requested) ? requested : null;
}
export function schoolReplyRecipient(message: {
  reply_to?: unknown;
  from?: unknown;
}): string | null {
  // Parse entries independently, never split a string containing several addresses.
  return (
    emailArray(message.reply_to)[0] ?? parseSchoolEmailAddress(message.from)
  );
}
export function schoolMessageText(message: {
  text?: string | null;
  html?: string | null;
}): string {
  if (typeof message.text === "string" && message.text.trim())
    return message.text.slice(0, 500_000);
  if (!message.html) return "";
  return convert(message.html, {
    wordwrap: false,
    limits: { maxInputLength: 5_000_000 },
    selectors: [
      { selector: "script", format: "skip" },
      { selector: "style", format: "skip" },
      { selector: "img", format: "skip" },
      { selector: "a", options: { ignoreHref: true } },
    ],
  }).slice(0, 500_000);
}
function metadataText(value: unknown, cap = 256): string {
  return typeof value === "string"
    ? value
        .replace(/[\x00-\x1f\x7f]/g, " ")
        .trim()
        .slice(0, cap)
    : "";
}
function createdAtMs(value: string) {
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}
function summary(email: ListReceivingEmail | Received, mailbox: SchoolAddress) {
  return {
    id: email.id,
    from: parseSchoolEmailAddress(email.from) ?? "",
    subject: metadataText(email.subject),
    to: emailArray(email.to),
    mailbox,
    createdAtMs: createdAtMs(email.created_at),
    attachmentCount: Array.isArray(email.attachments)
      ? email.attachments.length
      : 0,
  };
}
export function safeSchoolThreadHeader(
  value: unknown,
  maximum = 900
): string | null {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.length > maximum ||
    /[\x00-\x1f\x7f]/.test(value)
  )
    return null;
  const header = value.trim();
  // Strict message-id grammar; only bracketed IDs separated by spaces, no injected fields.
  return /^<[a-z0-9.!#$%&'*+/=?^_`{|}~@-]+>(?: +<[a-z0-9.!#$%&'*+/=?^_`{|}~@-]+>)*$/i.test(
    header
  )
    ? header
    : null;
}
export function schoolThreadHeaders(message: {
  message_id?: unknown;
  headers?: Record<string, string> | null;
}): Record<string, string> {
  const rawId = message.message_id;
  const id = safeSchoolThreadHeader(rawId, 256);
  const headers: Record<string, string> = {};
  if (!id || id.includes(" ")) return headers;
  headers["In-Reply-To"] = id;
  const references = Object.entries(message.headers ?? {}).find(
    ([key]) => key.toLowerCase() === "references"
  )?.[1];
  const safe = safeSchoolThreadHeader(references);
  const chain = safe ? `${safe} ${id}` : id;
  headers.References = chain.length <= 998 ? chain : id;
  return headers;
}
export function schoolReplySubject(subject: string): string {
  const safe = metadataText(subject, 256);
  return (/^re:/i.test(safe) ? safe : `Re: ${safe}`).slice(0, 256);
}
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
export function approvedSchoolAttachmentUrl(value: unknown): string | null {
  if (
    typeof value !== "string" ||
    value.length > 8192 ||
    /[\x00-\x20\x7f\\]/.test(value)
  )
    return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      (url.port && url.port !== "443")
    )
      return null;
    const host = url.hostname.toLowerCase();
    if (
      host !== "cdn.resend.app" &&
      !host.endsWith(".resend.com") &&
      !host.endsWith(".resend.app")
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}
async function fetchScopedEmail(
  resend: Resend,
  id: string
): Promise<{ email: Received; mailbox: SchoolAddress }> {
  let result;
  try {
    result = await resend.emails.receiving.get(id, { html_format: "cid" });
  } catch {
    fail(
      "INTERNAL_SERVER_ERROR",
      "Resend could not retrieve this message. Please refresh later."
    );
  }
  if (result.error || !result.data) {
    if (result.error?.name === "not_found")
      fail("NOT_FOUND", "School message is unavailable.");
    fail(
      "INTERNAL_SERVER_ERROR",
      "Resend could not retrieve this message. Please refresh later."
    );
  }
  const mailbox = scopedMailbox(result.data);
  if (!mailbox || result.data.id !== id)
    fail("NOT_FOUND", "School message is unavailable.");
  return { email: result.data, mailbox };
}
async function senderMatches(tx: Executor, sender: string | null) {
  if (!sender) return [];
  const rows = await tx
    .select({
      applicationId: applications.id,
      leadId: applications.leadId,
      parentName: applications.parentName,
      studentFirstName: applications.studentFirstName,
      studentLastName: applications.studentLastName,
    })
    .from(applications)
    .where(
      and(
        sql`lower(trim(${applications.parentEmail})) = ${sender}`,
        eq(applications.isDeleted, false),
        eq(applications.isArchived, false)
      )
    )
    .orderBy(asc(applications.id))
    .limit(100);
  return rows.map(({ studentFirstName, studentLastName, ...row }) => ({
    ...row,
    studentName: `${studentFirstName} ${studentLastName}`.trim(),
  }));
}
export async function schoolEmailStatus(ctx: TrpcContext) {
  await authorize(ctx);
  return {
    configured: Boolean(process.env.RESEND_API_KEY?.trim()),
    provider: "Resend" as const,
    addresses: [...SCHOOL_EMAIL_ADDRESSES],
    storage: "provider" as const,
  };
}
export async function listSchoolEmails(
  ctx: TrpcContext,
  input?: { cursor?: string; mailbox?: SchoolMailbox }
) {
  await authorize(ctx);
  const resend = provider();
  let result;
  try {
    result = await resend.emails.receiving.list({
      limit: 100,
      ...(input?.cursor ? { after: input.cursor } : {}),
    });
  } catch {
    fail(
      "INTERNAL_SERVER_ERROR",
      "Resend could not refresh the school inbox. Please try later."
    );
  }
  if (result.error || !result.data)
    fail(
      "INTERNAL_SERVER_ERROR",
      "Resend could not refresh the school inbox. Please try later."
    );
  const unfiltered = result.data.data;
  return {
    items: unfiltered.flatMap(email => {
      const mailbox = scopedMailbox(email, input?.mailbox);
      return mailbox ? [summary(email, mailbox)] : [];
    }),
    // An empty filtered page can still have more pages. Never use the filtered last item.
    nextCursor: result.data.has_more ? (unfiltered.at(-1)?.id ?? null) : null,
    checkedAtMs: Date.now(),
  };
}
export async function getSchoolEmail(ctx: TrpcContext, id: string) {
  await authorize(ctx);
  const { email, mailbox } = await fetchScopedEmail(provider(), id);
  const db = await database();
  const [matches, replies] = await Promise.all([
    senderMatches(db, parseSchoolEmailAddress(email.from)),
    db
      .select({
        requestId: schoolEmailReplies.requestId,
        state: schoolEmailReplies.state,
        body: schoolEmailReplies.body,
        recipient: schoolEmailReplies.recipient,
        subject: schoolEmailReplies.subject,
        actor: schoolEmailReplies.actor,
        createdAtMs: schoolEmailReplies.createdAtMs,
        providerMessageId: schoolEmailReplies.providerMessageId,
        error: schoolEmailReplies.error,
      })
      .from(schoolEmailReplies)
      .where(eq(schoolEmailReplies.receivedEmailId, id))
      .orderBy(asc(schoolEmailReplies.createdAtMs)),
  ]);
  const { attachmentCount: _attachmentCount, ...detailSummary } = summary(
    email,
    mailbox
  );
  return {
    ...detailSummary,
    replyTo: schoolReplyRecipient(email),
    text: schoolMessageText(email),
    attachments: (email.attachments ?? []).map(attachment => ({
      id: attachment.id,
      filename: metadataText(attachment.filename, 255) || "attachment",
      size: Number.isFinite(attachment.size) ? Math.max(0, attachment.size) : 0,
      contentType:
        metadataText(attachment.content_type, 128) ||
        "application/octet-stream",
    })),
    matches,
    replies,
  };
}
export async function schoolEmailAttachment(
  ctx: TrpcContext,
  input: { emailId: string; id: string }
) {
  await authorize(ctx, true);
  const resend = provider();
  const { email } = await fetchScopedEmail(resend, input.emailId);
  const attachment = email.attachments?.find(item => item.id === input.id);
  if (!attachment) fail("NOT_FOUND", "School attachment is unavailable.");
  let result;
  try {
    result = await resend.emails.receiving.attachments.get(input);
  } catch {
    fail(
      "INTERNAL_SERVER_ERROR",
      "Resend could not retrieve this attachment. Please try later."
    );
  }
  if (result.error || !result.data || result.data.id !== input.id)
    fail("NOT_FOUND", "School attachment is unavailable.");
  const url = approvedSchoolAttachmentUrl(result.data.download_url);
  if (!url || !Number.isFinite(Date.parse(result.data.expires_at)))
    fail(
      "PRECONDITION_FAILED",
      "The provider returned an unsupported attachment download link."
    );
  return {
    url,
    expiresAt: result.data.expires_at,
    filename: metadataText(attachment.filename, 255) || "attachment",
  };
}

export function schoolReplyFingerprint(input: {
  emailId: string;
  body: string;
  recipient: string;
  mailbox: string;
}) {
  return createHash("sha256")
    .update(
      JSON.stringify([
        input.emailId,
        input.body,
        input.recipient,
        input.mailbox,
      ])
    )
    .digest("hex");
}
export function validateSchoolReplyReplay(
  row: SchoolEmailReply,
  fingerprint: string,
  actor: string,
  now = Date.now()
): ReplyResult | null {
  if (row.fingerprint !== fingerprint)
    fail(
      "CONFLICT",
      "This reply request ID is already bound to a different payload."
    );
  if (row.actor !== actor)
    fail(
      "CONFLICT",
      "Only the original staff sender can retry this saved reply. Other team members must ask that sender or review provider history."
    );
  if (row.state !== "pending") return replyResult(row);
  if (
    now - row.createdAtMs >= SCHOOL_REPLY_RETRY_WINDOW_MS ||
    now < row.createdAtMs
  )
    fail("CONFLICT", EXPIRED_ERROR);
  return null;
}
function replyResult(row: SchoolEmailReply): ReplyResult {
  return {
    state: row.state,
    ...(row.providerMessageId ? { messageId: row.providerMessageId } : {}),
    ...(row.error ? { error: row.error } : {}),
  };
}
async function lockReply(tx: Executor, requestId: string) {
  const [row] = await tx
    .select()
    .from(schoolEmailReplies)
    .where(eq(schoolEmailReplies.requestId, requestId))
    .limit(1)
    .for("update");
  if (!row)
    fail(
      "INTERNAL_SERVER_ERROR",
      "School reply reservation is unavailable; do not create another request."
    );
  return row;
}
export function definitiveSchoolSendError(
  error: Pick<ErrorResponse, "name" | "statusCode">
): boolean {
  // A known rejection is definitive. Transport/5xx/unknown/409 concurrency can
  // already have been accepted upstream, so must retain the same pending key.
  if (error.statusCode && error.statusCode >= 500) return false;
  return new Set([
    "invalid_idempotency_key",
    "validation_error",
    "missing_api_key",
    "restricted_api_key",
    "invalid_api_key",
    "not_found",
    "method_not_allowed",
    "invalid_attachment",
    "invalid_from_address",
    "invalid_access",
    "invalid_parameter",
    "invalid_region",
    "missing_required_field",
    "monthly_quota_exceeded",
    "daily_quota_exceeded",
    "rate_limit_exceeded",
    "security_error",
  ]).has(error.name);
}
async function finalizeReply(
  db: Database,
  requestId: string,
  outcome: {
    state: "accepted" | "failed" | "pending";
    messageId?: string;
    error?: string;
  },
  sender: string | null
): Promise<ReplyResult> {
  return db.transaction(async tx => {
    const row = await lockReply(tx, requestId);
    // The row lock and atomic log/state transaction guarantee exactly one audit
    // log even when several identical requests send/finalize concurrently.
    if (row.state !== "pending") return replyResult(row);
    const updated = {
      ...row,
      state: outcome.state,
      providerMessageId: outcome.messageId ?? null,
      error: outcome.error ?? null,
      updatedAtMs: Date.now(),
    };
    if (outcome.state !== "pending") {
      const matches = await senderMatches(tx, sender);
      await tx.insert(emailLogs).values({
        toEmail: row.recipient,
        subject: row.subject,
        body: row.body,
        templateName: "School inbox reply",
        applicationId: matches[0]?.applicationId ?? null,
        sentBy: row.actor,
        status: outcome.state === "accepted" ? "sent" : "failed",
        errorMessage: outcome.error ?? null,
      });
    }
    await tx
      .update(schoolEmailReplies)
      .set({
        state: updated.state,
        providerMessageId: updated.providerMessageId,
        error: updated.error,
        updatedAtMs: updated.updatedAtMs,
      })
      .where(eq(schoolEmailReplies.requestId, requestId));
    return replyResult(updated);
  });
}
export async function replySchoolEmail(
  ctx: TrpcContext,
  input: {
    emailId: string;
    requestId: string;
    body: string;
    confirmRecipient: string;
  }
): Promise<ReplyResult> {
  const staff = await authorize(ctx, true);
  const body = input.body.trim();
  if (!body || body.length > 20_000)
    fail("BAD_REQUEST", "Reply must contain 1–20,000 characters.");
  const resend = provider();
  // Always re-scope, including accepted/failed replays. No arbitrary outgoing recipients.
  const { email, mailbox } = await fetchScopedEmail(resend, input.emailId);
  const recipient = schoolReplyRecipient(email);
  const confirmation = parseSchoolEmailAddress(input.confirmRecipient);
  if (!recipient || confirmation !== recipient)
    fail(
      "BAD_REQUEST",
      "The confirmed recipient does not match this message's safe reply address."
    );
  const subject = schoolReplySubject(email.subject);
  const payload: SendPayload = {
    from: `Universal One Academy <${mailbox}>`,
    to: [recipient],
    replyTo: mailbox,
    subject,
    text: body,
    // Force HTML mode after escaping plain text; never pass unescaped user HTML.
    html: buildHtmlEmail(
      `<div>${escapeHtml(body).replace(/\n/g, "<br>")}</div>`,
      subject
    ),
    headers: schoolThreadHeaders(email),
  };
  const fingerprint = schoolReplyFingerprint({
    emailId: input.emailId,
    body,
    recipient,
    mailbox,
  });
  const db = await database();
  const reservation = await db.transaction(async tx => {
    const live = await requireEnrollmentStaff(ctx, tx);
    if (live.actor !== staff.actor)
      fail("CONFLICT", "Staff identity changed. Please sign in again.");
    const now = Date.now();
    const record: InsertSchoolEmailReply = {
      requestId: input.requestId,
      receivedEmailId: input.emailId,
      fingerprint,
      state: "pending",
      providerMessageId: null,
      subject,
      body,
      recipient,
      mailbox,
      actor: staff.actor,
      createdAtMs: now,
      updatedAtMs: now,
      error: PENDING_ERROR,
      outboundPayload: JSON.stringify(payload),
    };
    // An atomic no-op upsert avoids the absent-row SELECT/INSERT race. The PK
    // serializes contenders; never overwrite the original payload/actor/time.
    await tx
      .insert(schoolEmailReplies)
      .values(record)
      .onDuplicateKeyUpdate({
        set: { requestId: sql`${schoolEmailReplies.requestId}` },
      });
    const row = await lockReply(tx, input.requestId);
    const replay = validateSchoolReplyReplay(
      row,
      fingerprint,
      staff.actor,
      now
    );
    return { row, replay };
  });
  if (reservation.replay) return reservation.replay;
  // Credential/permission may be revoked while receiving/DB calls are in flight.
  const live = await requireEnrollmentStaff(ctx);
  if (live.actor !== staff.actor)
    fail("CONFLICT", "Staff identity changed. Please sign in again.");
  if (Date.now() - reservation.row.createdAtMs >= SCHOOL_REPLY_RETRY_WINDOW_MS)
    fail("CONFLICT", EXPIRED_ERROR);
  let outcome: {
    state: "accepted" | "failed" | "pending";
    messageId?: string;
    error?: string;
  };
  try {
    const savedPayload = JSON.parse(
      reservation.row.outboundPayload
    ) as SendPayload;
    const result = await resend.emails.send(savedPayload, {
      idempotencyKey: `school-reply/${reservation.row.requestId}`,
    });
    if (result.error) {
      const definitive = definitiveSchoolSendError(result.error);
      outcome = definitive
        ? {
            state: "failed",
            error: `Resend rejected this reply (${metadataText(result.error.name, 64)}). Review the request before composing another reply.`,
          }
        : { state: "pending", error: PENDING_ERROR };
    } else if (result.data?.id)
      outcome = { state: "accepted", messageId: result.data.id };
    else outcome = { state: "pending", error: PENDING_ERROR };
  } catch {
    // Never echo/log SDK exceptions: they can include credentials, payloads, URLs.
    outcome = { state: "pending", error: PENDING_ERROR };
  }
  // If this transaction fails after provider acceptance, the durable row remains
  // pending. A retry reconciles using the exact original provider key/payload.
  try {
    return await finalizeReply(
      db,
      input.requestId,
      outcome,
      parseSchoolEmailAddress(email.from)
    );
  } catch {
    fail(
      "INTERNAL_SERVER_ERROR",
      "The reply result could not be saved. Retry only this same saved request within 23 hours or ask staff to review provider history; do not create another reply."
    );
  }
}
