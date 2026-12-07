import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EventEmitter } from "node:events";
import type { Request } from "express";
import { MySqlDialect } from "drizzle-orm/mysql-core";
const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
import { assertUploadContentLength, clearUploadBuffers, guardMultipartStream, reserveUploadQuota, UPLOAD_REQUEST_MAX_BYTES, UploadAdmission } from "./uploadQuota";

const request = (ip = "192.0.2.10") => ({ headers: {}, ip, socket: { remoteAddress: ip } }) as Request;
const dialect = new MySqlDialect();
let buckets: Map<string, { attempts: number; reserved_bytes: number }>;
let statements: string[];
let tail: Promise<unknown>;
function database() {
  return { transaction: async (work: (tx: any) => Promise<unknown>) => {
    const run = tail.then(async () => {
      const snapshot = new Map(Array.from(buckets, ([key, value]) => [key, { ...value }]));
      try { return await work({ execute: async (query: any) => {
        const parsed = dialect.sqlToQuery(query), text = parsed.sql, p = parsed.params;
        statements.push(`${text} ${JSON.stringify(p)}`);
        if (text.startsWith("INSERT")) { const key = `${p[0]}:${p[1]}`; if (!buckets.has(key)) buckets.set(key, { attempts: 0, reserved_bytes: 0 }); return [[], []]; }
        if (text.startsWith("SELECT")) return [[buckets.get(`${p[0]}:${p[1]}`)], []];
        if (text.startsWith("UPDATE")) { const row = buckets.get(`${p[1]}:${p[2]}`)!; row.attempts++; row.reserved_bytes += Number(p[0]); return [[], []]; }
        return [[], []];
      } }); } catch (error) { buckets = snapshot; throw error; }
    });
    tail = run.catch(() => undefined); return run;
  } };
}
beforeEach(() => {
  vi.stubEnv("JWT_SECRET", "synthetic-quota-secret"); buckets = new Map(); statements = []; tail = Promise.resolve(); mocks.getDb.mockResolvedValue(database());
});
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });

describe("AUTH-05 upload reservations", () => {
  it("rejects invalid/oversized content length and allows bounded chunked requests", () => {
    for (const value of ["NaN", "-1", "1.5", "9999999999999", String(UPLOAD_REQUEST_MAX_BYTES + 1)]) expect(() => assertUploadContentLength({ headers: { "content-length": value } })).toThrow();
    expect(() => assertUploadContentLength({ headers: {} })).not.toThrow();
    expect(() => assertUploadContentLength({ headers: { "content-length": String(UPLOAD_REQUEST_MAX_BYTES) } })).not.toThrow();
  });
  it("bounds concurrent memory allocations per actor and globally, releasing idempotently", () => {
    const gate = new UploadAdmission(), a = gate.reserve("a"), b = gate.reserve("a");
    expect(() => gate.reserve("a")).toThrow("limit"); a(); a(); const c = gate.reserve("a");
    const leases = Array.from({ length: 6 }, (_, i) => gate.reserve(`other:${i}`));
    expect(() => gate.reserve("extra")).toThrow("limit"); b(); c(); leases.forEach(release => release());
    expect(() => gate.reserve("a")()).not.toThrow();
  });
  it("charges conservative bytes BEFORE parsing, survives worker admission instances, and never stores private identifiers", async () => {
    for (let i = 0; i < 14; i++) (await reserveUploadQuota(request(), "enrollment:synthetic-account"))();
    await expect(reserveUploadQuota(request(), "enrollment:synthetic-account")).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(buckets.size).toBe(2);
    expect(Array.from(buckets.values()).every(row => row.attempts === 14)).toBe(true);
    expect(statements.join("\n")).not.toContain("synthetic-account");
    expect(statements.join("\n")).not.toContain("192.0.2.10");
    expect(statements.join("\n")).toContain("FOR UPDATE");
  });
  it("atomically bounds competing worker requests using shared database state", async () => {
    for (let i = 0; i < 13; i++) (await reserveUploadQuota(request(), "enrollment:race"))();
    const result = await Promise.allSettled([reserveUploadQuota(request(), "enrollment:race"), reserveUploadQuota(request(), "enrollment:race")]);
    const success = result.filter((r): r is PromiseFulfilledResult<() => void> => r.status === "fulfilled"); success.forEach(r => r.value());
    expect(success).toHaveLength(1);
  });
  it("bounds shared network budgets even when actors rotate", async () => {
    for (let i = 0; i < 49; i++) (await reserveUploadQuota(request(), `staff:rotating:${i}`))();
    await expect(reserveUploadQuota(request(), "staff:rotating:50")).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(Array.from(buckets.values()).some(row => row.attempts === 49)).toBe(true);
  });
  it("starts a fresh durable window after expiry and never uses spoofed forwarding headers", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-07T00:00:00Z"));
    for (let i = 0; i < 14; i++) { const req = request(); req.headers["x-forwarded-for"] = `spoofed-${i}`; (await reserveUploadQuota(req, "staff:expiry"))(); }
    await expect(reserveUploadQuota(request(), "staff:expiry")).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(statements.join("\n")).not.toContain("spoofed-");
    vi.advanceTimersByTime(16 * 60 * 1000); (await reserveUploadQuota(request(), "staff:expiry"))();
    expect(buckets.size).toBe(4);
  });
  it("fails closed on missing migration/database and releases local admission for retries", async () => {
    mocks.getDb.mockResolvedValue(null);
    for (let i = 0; i < 3; i++) await expect(reserveUploadQuota(request(), "staff:failed")).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    mocks.getDb.mockResolvedValue({ transaction: () => { throw new Error("private SQL error"); } });
    await expect(reserveUploadQuota(request(), "staff:failed")).rejects.toThrow("temporarily unavailable");
  });
  it("bounds chunked multipart preamble and time without buffering it", () => {
    const req = Object.assign(new EventEmitter(), { pause: vi.fn(), destroy: vi.fn() }); const fail = vi.fn();
    const cleanup = guardMultipartStream(req as unknown as Request, fail);
    req.emit("data", Buffer.alloc(UPLOAD_REQUEST_MAX_BYTES)); expect(fail).not.toHaveBeenCalled(); req.emit("data", Buffer.from("x"));
    expect(fail).toHaveBeenCalledOnce(); expect(req.pause).toHaveBeenCalledOnce(); expect(req.destroy).toHaveBeenCalledOnce(); cleanup();
    vi.useFakeTimers(); const slow = Object.assign(new EventEmitter(), { pause: vi.fn(), destroy: vi.fn() }); const timeout = vi.fn();
    guardMultipartStream(slow as unknown as Request, timeout); vi.advanceTimersByTime(60000); expect(timeout).toHaveBeenCalledOnce();
  });
  it("zeroes all reachable multipart file buffers after success or failure", () => {
    const a = Buffer.from("synthetic"), b = Buffer.from("other"); clearUploadBuffers({ file: { buffer: a }, files: { file: [{ buffer: b }] } } as unknown as Request);
    expect(a).toEqual(Buffer.alloc(a.length)); expect(b).toEqual(Buffer.alloc(b.length));
  });
});
