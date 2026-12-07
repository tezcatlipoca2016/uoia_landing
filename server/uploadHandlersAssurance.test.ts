import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PassThrough } from "node:stream";
import type { Express, Request, Response } from "express";
import { TRPCError } from "@trpc/server";
const mock = vi.hoisted(() => ({ staff: vi.fn(), origin: vi.fn(), family: vi.fn(), allowed: vi.fn(), put: vi.fn(), storage: vi.fn(), quota: vi.fn(), release: vi.fn(), scan: vi.fn() }));
vi.mock("./staffSessionSecurity", () => ({ requireActiveStaff: mock.staff, requireStaffMutationOrigin: mock.origin }));
vi.mock("./enrollmentService", () => ({ requireEnrollmentFamily: mock.family, assertEnrollmentUploadAllowed: mock.allowed, uploadEnrollmentDocument: mock.put, downloadEnrollmentDocument: vi.fn() }));
vi.mock("./_core/sdk", () => ({ sdk: { authenticateRequest: vi.fn() } }));
vi.mock("./storage", () => ({ storagePut: mock.storage }));
vi.mock("./uploadMalwareGate", () => ({ enforceUploadMalwarePolicy: mock.scan }));
vi.mock("./uploadQuota", async importOriginal => ({ ...await importOriginal<typeof import("./uploadQuota")>(), reserveUploadQuota: mock.quota }));
import { registerStaffEmailAttachmentUpload } from "./staffEmailAttachmentUpload";
import { registerEnrollmentUpload } from "./enrollmentUpload";
import { APPROVED_UPLOAD_TYPES } from "./uploadContentAssurance";
import { officeFiles, syntheticCfb, syntheticJpeg, syntheticPdf, syntheticPng, syntheticZip } from "./uploadAssuranceFixtures";

type Part = { name: string; fileName?: string; mime?: string; bytes: Buffer };
function multipart(parts: Part[]) {
  const boundary = "synthetic-upload-test-boundary";
  return { boundary, bytes: Buffer.concat([...parts.flatMap(part => [Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${part.name}"${part.fileName ? `; filename="${part.fileName}"` : ""}\r\n${part.mime ? `Content-Type: ${part.mime}\r\n` : ""}\r\n`), part.bytes, Buffer.from("\r\n")]), Buffer.from(`--${boundary}--\r\n`)]) };
}
let handlers: Record<string, (req: Request, res: Response) => Promise<void>>;
let fetchSpy: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.clearAllMocks(); handlers = {};
  fetchSpy = vi.fn(() => { throw new Error("Unexpected outbound request"); }); vi.stubGlobal("fetch", fetchSpy);
  mock.staff.mockResolvedValue({ actor: "staff:synthetic", role: "admissions" }); mock.origin.mockReturnValue(undefined);
  mock.family.mockResolvedValue({ applicationId: 999, email: "synthetic@example.test" }); mock.allowed.mockResolvedValue(undefined);
  mock.quota.mockResolvedValue(mock.release); mock.scan.mockResolvedValue({ status: "not_configured" }); mock.storage.mockImplementation(async key => ({ key, url: "/not-returned" })); mock.put.mockResolvedValue({ authoritative: true });
  const app = { post: (path: string, handler: any) => { handlers[path] = handler; }, get: vi.fn() } as unknown as Express;
  registerStaffEmailAttachmentUpload(app); registerEnrollmentUpload(app);
});
afterEach(() => { expect(fetchSpy).not.toHaveBeenCalled(); vi.unstubAllGlobals(); });
async function run(path: string, parts: Part[]) {
  const { bytes, boundary } = multipart(parts);
  const stream = new PassThrough(); const req = stream as unknown as Request;
  Object.assign(req, { headers: { "content-type": `multipart/form-data; boundary=${boundary}`, "content-length": String(bytes.length), host: "localhost", origin: "http://localhost" }, protocol: "http", ip: "192.0.2.20" });
  let finish!: () => void; const finished = new Promise<void>(resolve => { finish = resolve; });
  const res = { setHeader: vi.fn(), status: vi.fn(), json: vi.fn(() => finish()), send: vi.fn(() => finish()) }; res.status.mockReturnValue(res);
  await handlers[path](req, res as unknown as Response); stream.end(bytes);
  await finished; await new Promise(resolve => setImmediate(resolve));
  return { req, res };
}
const file = (bytes = syntheticPdf, fileName = "Synthetic.pdf", mime = "application/pdf"): Part => ({ name: "file", bytes: Buffer.from(bytes), fileName, mime });
const category = (): Part => ({ name: "requirementId", bytes: Buffer.from("curp") });
describe("AUTH-05 real multipart upload route boundaries with synthetic requests", () => {
  it.each(Object.entries(APPROVED_UPLOAD_TYPES))("preserves approved staff attachment format %s", async (mime, extensions) => {
    const ext = extensions[0];
    const content = mime === "application/pdf" ? syntheticPdf : mime === "image/png" ? syntheticPng() : mime === "image/jpeg" ? syntheticJpeg : ext.endsWith("x") ? syntheticZip(officeFiles(ext as ".docx")) : syntheticCfb(ext as ".doc");
    let stored: Buffer | undefined; mock.storage.mockImplementationOnce(async (key: string, bytes: Buffer) => { stored = Buffer.from(bytes); return { key }; });
    const { req, res } = await run("/api/staff-email-attachment", [file(content, `Synthetic${ext}`, mime)]);
    expect(res.status).not.toHaveBeenCalled(); expect(res.json).toHaveBeenCalledWith({ key: expect.stringMatching(/^staff-email-attachments\//), fileName: `Synthetic${ext}`, mimeType: mime, sizeBytes: content.length });
    expect(stored).toEqual(content); expect(req.file!.buffer).toEqual(Buffer.alloc(content.length)); expect(mock.release).toHaveBeenCalledOnce(); expect(mock.scan).toHaveBeenCalledOnce();
  });
  it("accepts enrollment file/category in either order using the real parser", async () => {
    for (const parts of [[file(), category()], [category(), file()]]) {
      const { res, req } = await run("/api/enrollment/upload", parts);
      expect(res.status).not.toHaveBeenCalled(); expect(res.json).toHaveBeenCalledWith({ authoritative: true }); expect(req.file!.buffer).toEqual(Buffer.alloc(syntheticPdf.length));
    }
    expect(mock.put).toHaveBeenCalledTimes(2);
  });
  it.each(["/api/staff-email-attachment", "/api/enrollment/upload"])("rejects spoofed file content before storage: %s", async path => {
    const parts = [file(Buffer.from("<html>Not PDF</html>"))]; if (path.includes("enrollment")) parts.push(category());
    const { res, req } = await run(path, parts); expect(res.status).toHaveBeenCalledWith(400); expect(mock.storage).not.toHaveBeenCalled(); expect(mock.put).not.toHaveBeenCalled(); expect(req.file!.buffer).toEqual(Buffer.alloc(req.file!.buffer.length));
  });
  it("rejects extra staff fields/files and oversized enrollment category without storing", async () => {
    for (const parts of [[file(), category()], [file(), file()], [category()]]) { const { res } = await run("/api/staff-email-attachment", parts); expect(res.status).toHaveBeenCalledWith(400); }
    const { res } = await run("/api/enrollment/upload", [file(), { name: "requirementId", bytes: Buffer.alloc(81, 97) }]); expect(res.status).toHaveBeenCalledWith(400);
    expect(mock.storage).not.toHaveBeenCalled(); expect(mock.put).not.toHaveBeenCalled();
  });
  it("fails closed when required scanner rejects a document", async () => {
    mock.scan.mockRejectedValue(new TRPCError({ code: "BAD_REQUEST", message: "Document was rejected by security checking." }));
    for (const path of ["/api/staff-email-attachment", "/api/enrollment/upload"]) {
      const { res } = await run(path, path.includes("enrollment") ? [file(), category()] : [file()]); expect(res.status).toHaveBeenCalledWith(400);
    }
    expect(mock.storage).not.toHaveBeenCalled(); expect(mock.put).not.toHaveBeenCalled();
  });
  it("returns 429 for quota exhaustion and never invokes storage or scanner", async () => {
    mock.quota.mockRejectedValue(new TRPCError({ code: "TOO_MANY_REQUESTS" }));
    const { res } = await run("/api/staff-email-attachment", [file()]); expect(res.status).toHaveBeenCalledWith(429); expect(mock.storage).not.toHaveBeenCalled(); expect(mock.scan).not.toHaveBeenCalled();
  });
  it("retains pre-parser authorization denial and post-parser revocation denial", async () => {
    mock.staff.mockRejectedValueOnce(new TRPCError({ code: "UNAUTHORIZED" }));
    let result = await run("/api/staff-email-attachment", [file()]); expect(result.res.status).toHaveBeenCalledWith(401); expect(mock.quota).not.toHaveBeenCalled();
    mock.staff.mockResolvedValueOnce({ actor: "staff:synthetic" }).mockRejectedValueOnce(new TRPCError({ code: "UNAUTHORIZED" }));
    result = await run("/api/staff-email-attachment", [file()]); expect(result.res.status).toHaveBeenCalledWith(401); expect(result.req.file!.buffer).toEqual(Buffer.alloc(syntheticPdf.length)); expect(mock.storage).not.toHaveBeenCalled();
  });
});
