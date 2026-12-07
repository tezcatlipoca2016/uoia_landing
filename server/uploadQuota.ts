import { createHmac } from "node:crypto";
import { sql } from "drizzle-orm";
import type { Request } from "express";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { UPLOAD_MAX_BYTES } from "./uploadContentAssurance";

const WINDOW_MS = 15 * 60 * 1000;
export const UPLOAD_REQUEST_MAX_BYTES = UPLOAD_MAX_BYTES + 64 * 1024;
const limited = () => new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Upload limit reached. Please try again later." });
const unavailable = () => new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Uploads are temporarily unavailable. Please try again later." });

/** Process memory admission is additional to, not a replacement for, durable quotas. */
export class UploadAdmission {
  private active = new Map<string, number>();
  private total = 0;
  reserve(actor: string): () => void {
    if (this.total >= 8 || (this.active.get(actor) ?? 0) >= 2) throw limited();
    this.total++; this.active.set(actor, (this.active.get(actor) ?? 0) + 1);
    let released = false;
    return () => {
      if (released) return; released = true; this.total--;
      const next = (this.active.get(actor) ?? 1) - 1;
      if (next) this.active.set(actor, next); else this.active.delete(actor);
    };
  }
}
const admission = new UploadAdmission();
function quotaKey(value: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw unavailable();
  return createHmac("sha256", secret).update(`UOIA/upload-quota/v1/${value}`).digest("hex");
}
export function assertUploadContentLength(req: Pick<Request, "headers">) {
  const header = req.headers["content-length"];
  if (header !== undefined && (typeof header !== "string" || !/^\d{1,12}$/.test(header) || Number(header) > UPLOAD_REQUEST_MAX_BYTES))
    throw new TRPCError({ code: "BAD_REQUEST", message: "Document size is not allowed." });
}
/** Atomic DB row locks make account and network attempts/byte reservations multi-worker safe.
 * Charge the maximum possible body BEFORE parsing; failures also consume quota. No filenames,
 * email addresses, cookies or document content enter this table. Migration must precede release.
 */
export async function reserveUploadQuota(req: Request, actor: string): Promise<() => void> {
  assertUploadContentLength(req);
  const release = admission.reserve(actor);
  try {
    const db = await getDb(); if (!db) throw unavailable();
    const now = Date.now(), start = Math.floor(now / WINDOW_MS) * WINDOW_MS;
    // Do not parse caller-controlled forwarding headers; Express handles trusted ingress.
    const buckets = [
      { key: quotaKey(`account:${actor}`), attempts: 30, bytes: 150 * 1024 * 1024 },
      { key: quotaKey(`network:${req.ip || req.socket?.remoteAddress || "unknown"}`), attempts: 100, bytes: 500 * 1024 * 1024 },
    ].sort((a, b) => a.key.localeCompare(b.key));
    await db.transaction(async tx => {
      for (const bucket of buckets) {
        await tx.execute(sql`INSERT IGNORE INTO upload_rate_buckets (bucket_key, window_start, attempts, reserved_bytes, expires_at) VALUES (${bucket.key}, ${start}, 0, 0, ${start + 2 * WINDOW_MS})`);
        const [result] = await tx.execute(sql`SELECT attempts, reserved_bytes FROM upload_rate_buckets WHERE bucket_key = ${bucket.key} AND window_start = ${start} FOR UPDATE`);
        const row = (result as unknown as { attempts: number; reserved_bytes: number }[])[0];
        if (!row || Number(row.attempts) >= bucket.attempts || Number(row.reserved_bytes) + UPLOAD_REQUEST_MAX_BYTES > bucket.bytes) throw limited();
        await tx.execute(sql`UPDATE upload_rate_buckets SET attempts = attempts + 1, reserved_bytes = reserved_bytes + ${UPLOAD_REQUEST_MAX_BYTES} WHERE bucket_key = ${bucket.key} AND window_start = ${start}`);
      }
      await tx.execute(sql`DELETE FROM upload_rate_buckets WHERE expires_at < ${now} LIMIT 100`);
    });
    return release;
  } catch (error) {
    release();
    if (error instanceof TRPCError) throw error;
    throw unavailable();
  }
}

/** Bound chunked multipart preamble/epilogue as well as file bytes and slow streams.
 * The listener pauses input synchronously before returning an error, then closes the
 * abusive connection after the response. Normal requests retain keep-alive.
 */
export function guardMultipartStream(req: Request, onFailure: (error: TRPCError) => void): () => void {
  if (typeof req.on !== "function") return () => {}; // Lightweight unit request doubles.
  let received = 0, finished = false;
  const fail = () => {
    if (finished) return;
    cleanup(); req.pause();
    onFailure(new TRPCError({ code: "BAD_REQUEST", message: "Upload exceeded its size or time limit." }));
    // Do not drain an attacker-controlled unbounded request after rejecting it.
    req.destroy();
  };
  const onData = (chunk: Buffer | string) => { received += Buffer.byteLength(chunk); if (received > UPLOAD_REQUEST_MAX_BYTES) fail(); };
  const timer = setTimeout(fail, 60_000); timer.unref();
  function cleanup() { if (finished) return; finished = true; clearTimeout(timer); req.off("data", onData); }
  req.on("data", onData);
  return cleanup;
}
export function clearUploadBuffers(req: Request) {
  req.file?.buffer?.fill(0);
  const files = Array.isArray(req.files) ? req.files : Object.values(req.files ?? {}).flat();
  for (const file of files) file.buffer?.fill(0);
}
