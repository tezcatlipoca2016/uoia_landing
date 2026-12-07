import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { ENROLLMENT_MAX_FILE_BYTES } from "../shared/fullEnrollment";
import { syntheticPdf } from "./uploadAssuranceFixtures";
const mock = vi.hoisted(() => ({
  multer: vi.fn(),
  parser: vi.fn(),
  family: vi.fn(),
  allowed: vi.fn(),
  put: vi.fn(),
  download: vi.fn(),
  sdk: vi.fn(),
  quota: vi.fn(),
  release: vi.fn(),
  scan: vi.fn(),
  fetch: vi.fn(),
  getDb: vi.fn(),
}));
vi.mock("multer", () => {
  mock.multer.mockReturnValue({ single: () => mock.parser });
  return { default: Object.assign(mock.multer, { memoryStorage: () => ({}) }) };
});
vi.mock("./db", () => ({ getDb: mock.getDb }));
vi.mock("./uploadQuota", async importOriginal => ({
  ...await importOriginal<typeof import("./uploadQuota")>(),
  reserveUploadQuota: mock.quota,
}));
vi.mock("./uploadMalwareGate", () => ({ enforceUploadMalwarePolicy: mock.scan }));
vi.mock("./_core/sdk", () => ({ sdk: { authenticateRequest: mock.sdk } }));
vi.mock("./enrollmentService", () => ({
  requireEnrollmentFamily: mock.family,
  assertEnrollmentUploadAllowed: mock.allowed,
  uploadEnrollmentDocument: mock.put,
  downloadEnrollmentDocument: mock.download,
}));
import { registerEnrollmentUpload } from "./enrollmentUpload";
let post: any, get: any;
let response: any;
let parserCompletion: Promise<unknown> | undefined;
const family = {
  applicationId: 1,
  email: "mock@example.test",
  expiresAtMs: Date.now() + 3600000,
};
const packet = {
  id: randomUUID(),
  status: "draft",
  revision: 2,
  documents: [],
};
const req = () => ({
  protocol: "https",
  headers: { host: "school.test", origin: "https://school.test" },
  params: { id: randomUUID() },
  body: { requirementId: "curp" },
  file: {
    buffer: Buffer.from(syntheticPdf),
    originalname: "a.pdf",
    mimetype: "application/pdf",
    size: syntheticPdf.length,
  },
});
async function run(handler: any, request: any) {
  parserCompletion = undefined;
  await handler(request, response);
  // Await the registered asynchronous callback, not an arbitrary microtask count.
  await parserCompletion;
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("JWT_SECRET", "mock-secret-for-local-tests");
  mock.fetch.mockImplementation(() => { throw new Error("Unexpected outbound request in isolated enrollment regression"); });
  vi.stubGlobal("fetch", mock.fetch);
  mock.getDb.mockImplementation(() => { throw new Error("Unexpected database call in isolated enrollment regression"); });
  mock.quota.mockImplementation(async (request: any) => {
    // Keep the real length guard while replacing only the durable reservation.
    const { assertUploadContentLength } = await import("./uploadQuota");
    assertUploadContentLength(request);
    return mock.release;
  });
  mock.scan.mockResolvedValue({ status: "not_configured" });
  response = {
    setHeader: vi.fn(),
    status: vi.fn(),
    json: vi.fn(),
    send: vi.fn(),
  };
  response.status.mockReturnValue(response);
  const app = {
    post: (_path: string, handler: any) => {
      post = handler;
    },
    get: (_path: string, handler: any) => {
      get = handler;
    },
  };
  registerEnrollmentUpload(app as any);
  mock.family.mockResolvedValue(family);
  mock.allowed.mockResolvedValue(undefined);
  mock.put.mockResolvedValue(packet);
  mock.parser.mockImplementation((_req: any, _res: any, callback: any) => {
    parserCompletion = Promise.resolve(callback(null));
  });
  mock.download.mockResolvedValue({
    bytes: Buffer.from("decrypted document"),
    fileName: "safe.pdf",
    mimeType: "application/pdf",
  });
});
afterEach(() => {
  expect(mock.fetch).not.toHaveBeenCalled();
  expect(mock.getDb).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("enrollment authenticated streaming endpoints", () => {
  it("checks same-origin and family authentication before invoking multipart buffer parser", async () => {
    const crossOrigin = req();
    crossOrigin.headers.origin = "https://attacker.test";
    await run(post, crossOrigin);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(mock.family).not.toHaveBeenCalled();
    expect(mock.parser).not.toHaveBeenCalled();
    expect(mock.quota).not.toHaveBeenCalled();
    mock.family.mockRejectedValue(
      new TRPCError({
        code: "UNAUTHORIZED",
        message: "Please verify enrollment access again.",
      })
    );
    await run(post, req());
    expect(response.status).toHaveBeenCalledWith(401);
    expect(mock.parser).not.toHaveBeenCalled();
    expect(mock.quota).not.toHaveBeenCalled();
  });
  it.each([
    undefined, "null", "https://school.test.attacker.test", "https://school.test:444", "https://school.test/path",
  ])("rejects hostile or absent origin %s before family lookup, quota and parser", async origin => {
    const request = req();
    (request.headers as any).origin = origin;
    await run(post, request);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(mock.family).not.toHaveBeenCalled();
    expect(mock.quota).not.toHaveBeenCalled();
    expect(mock.parser).not.toHaveBeenCalled();
    expect(mock.scan).not.toHaveBeenCalled();
    expect(mock.put).not.toHaveBeenCalled();
  });
  it("checks editable saved packet before parser and enforces request content-length bound", async () => {
    mock.allowed.mockRejectedValueOnce(
      new TRPCError({
        code: "CONFLICT",
        message: "This enrollment file is read-only.",
      })
    );
    await run(post, req());
    expect(mock.parser).not.toHaveBeenCalled();
    expect(mock.quota).not.toHaveBeenCalled();
    const tooLarge = req();
    (tooLarge.headers as any)["content-length"] = String(
      ENROLLMENT_MAX_FILE_BYTES + 65537
    );
    await run(post, tooLarge);
    expect(mock.parser).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenLastCalledWith(400);
  });
  it("accepts only a single applicable category and file, returns only the authoritative service DTO and clears plaintext buffers", async () => {
    const request = req();
    const bytes = Buffer.from(request.file.buffer);
    await run(post, request);
    expect(mock.family).toHaveBeenCalledTimes(2);
    expect(mock.put).toHaveBeenCalledWith(
      family,
      "curp",
      expect.any(Buffer),
      "a.pdf",
      "application/pdf"
    );
    expect(mock.quota).toHaveBeenCalledWith(request, "enrollment:1");
    expect(mock.scan).toHaveBeenCalledWith(request.file.buffer);
    expect(mock.scan.mock.invocationCallOrder[0]).toBeLessThan(mock.put.mock.invocationCallOrder[0]);
    expect(mock.release).toHaveBeenCalledOnce();
    expect(response.json).toHaveBeenCalledWith(packet);
    expect(request.file.buffer).toEqual(Buffer.alloc(bytes.length));
  });
  it("rejects a client storage reference, malformed category and parser limit errors", async () => {
    const injected = req();
    (injected.body as any).storageKey = "attacker-controlled";
    await run(post, injected);
    expect(mock.put).not.toHaveBeenCalled();
    const malformed = req();
    malformed.body.requirementId = "../../curp";
    await run(post, malformed);
    expect(mock.put).not.toHaveBeenCalled();
    mock.parser.mockImplementationOnce((_req: any, _res: any, callback: any) => {
      parserCompletion = Promise.resolve(callback(new Error("LIMIT_FILE_SIZE PRIVATE")));
    });
    await run(post, req());
    expect(response.status).toHaveBeenCalledWith(400);
    expect(JSON.stringify(response.json.mock.calls)).not.toContain("PRIVATE");
  });
  it.each([
    Buffer.from("sample document"),
    Buffer.from("%PDF-1.7"),
    Buffer.from("%PDF-1.7\n/JavaScript (evil)\n%%EOF"),
  ])("rejects fake, truncated or active PDFs before scanning or service storage", async buffer => {
    const request = req();
    request.file.buffer = Buffer.from(buffer);
    request.file.size = buffer.length;
    await run(post, request);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mock.scan).not.toHaveBeenCalled();
    expect(mock.put).not.toHaveBeenCalled();
    expect(mock.release).toHaveBeenCalledOnce();
    expect(request.file.buffer).toEqual(Buffer.alloc(buffer.length));
  });
  it("rejects an unapproved file type before scanning or storage", async () => {
    const request = req();
    request.file.mimetype = "text/html";
    await run(post, request);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mock.scan).not.toHaveBeenCalled();
    expect(mock.put).not.toHaveBeenCalled();
    expect(request.file.buffer).toEqual(Buffer.alloc(syntheticPdf.length));
  });
  it.each(["TOO_MANY_REQUESTS", "INTERNAL_SERVER_ERROR"] as const)(
    "rejects quota denial or outage %s before multipart allocation",
    async code => {
      mock.quota.mockRejectedValueOnce(new TRPCError({ code }));
      await run(post, req());
      expect(response.status).toHaveBeenCalledWith(code === "TOO_MANY_REQUESTS" ? 429 : 500);
      expect(mock.parser).not.toHaveBeenCalled();
      expect(mock.scan).not.toHaveBeenCalled();
      expect(mock.put).not.toHaveBeenCalled();
    }
  );
  it.each(["BAD_REQUEST", "INTERNAL_SERVER_ERROR"] as const)(
    "rejects configured scanner denial or outage %s without service storage",
    async code => {
      mock.scan.mockRejectedValueOnce(new TRPCError({ code }));
      const request = req();
      await run(post, request);
      expect(response.status).toHaveBeenCalledWith(code === "BAD_REQUEST" ? 400 : 500);
      expect(mock.put).not.toHaveBeenCalled();
      expect(mock.release).toHaveBeenCalledOnce();
      expect(request.file.buffer).toEqual(Buffer.alloc(syntheticPdf.length));
    }
  );
  it("fails closed when the scoped session changes during parsing", async () => {
    mock.family
      .mockResolvedValueOnce(family)
      .mockResolvedValueOnce({ ...family, email: "changed@example.test" });
    await run(post, req());
    expect(mock.put).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(401);
    expect(mock.scan).not.toHaveBeenCalled();
    expect(mock.release).toHaveBeenCalledOnce();
  });
  it("returns decrypted bytes as attachment/no-store/no-sniff with CSP and no public URL redirects", async () => {
    await run(get, req());
    expect(response.send).toHaveBeenCalledWith(
      Buffer.from("decrypted document")
    );
    expect(response.setHeader).toHaveBeenCalledWith(
      "Content-Disposition",
      'attachment; filename="safe.pdf"'
    );
    expect(response.setHeader).toHaveBeenCalledWith(
      "X-Content-Type-Options",
      "nosniff"
    );
    expect(response.setHeader).toHaveBeenCalledWith(
      "Cache-Control",
      "private, no-store, max-age=0"
    );
    expect(response.setHeader).toHaveBeenCalledWith(
      "Content-Security-Policy",
      "sandbox; default-src 'none'"
    );
    expect(mock.sdk).not.toHaveBeenCalled();
  });
  it("returns generic errors without exposing provider/body/file names and rejects malformed IDs", async () => {
    const invalid = req();
    invalid.params.id = "not-a-uuid";
    await run(get, invalid);
    expect(response.status).toHaveBeenCalledWith(404);
    expect(mock.download).not.toHaveBeenCalled();
    mock.download.mockRejectedValue(
      new Error("SECRET storage URL, family.pdf, plaintext")
    );
    await run(get, req());
    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenLastCalledWith({
      error: "Enrollment request could not be completed.",
    });
  });
});
