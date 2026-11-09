import { beforeEach, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { ENROLLMENT_MAX_FILE_BYTES } from "../shared/fullEnrollment";
const mock = vi.hoisted(() => ({
  multer: vi.fn(),
  parser: vi.fn(),
  family: vi.fn(),
  allowed: vi.fn(),
  put: vi.fn(),
  download: vi.fn(),
  sdk: vi.fn(),
}));
vi.mock("multer", () => {
  mock.multer.mockReturnValue({ single: () => mock.parser });
  return { default: Object.assign(mock.multer, { memoryStorage: () => ({}) }) };
});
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
    buffer: Buffer.from("sample document"),
    originalname: "a.pdf",
    mimetype: "application/pdf",
  },
});
async function run(handler: any, request: any) {
  await handler(request, response);
  // multer's callback is asynchronous and the endpoint itself intentionally does not return it.
  for (let i = 0; i < 8; i++) await Promise.resolve();
}
beforeEach(() => {
  vi.clearAllMocks();
  process.env.JWT_SECRET = "mock-secret-for-local-tests";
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
  mock.parser.mockImplementation((_req: any, _res: any, callback: any) =>
    callback(null)
  );
  mock.download.mockResolvedValue({
    bytes: Buffer.from("decrypted document"),
    fileName: "safe.pdf",
    mimeType: "application/pdf",
  });
});
describe("enrollment authenticated streaming endpoints", () => {
  it("checks same-origin and family authentication before invoking multipart buffer parser", async () => {
    const crossOrigin = req();
    crossOrigin.headers.origin = "https://attacker.test";
    await run(post, crossOrigin);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(mock.family).not.toHaveBeenCalled();
    expect(mock.parser).not.toHaveBeenCalled();
    mock.family.mockRejectedValue(
      new TRPCError({
        code: "UNAUTHORIZED",
        message: "Please verify enrollment access again.",
      })
    );
    await run(post, req());
    expect(response.status).toHaveBeenCalledWith(401);
    expect(mock.parser).not.toHaveBeenCalled();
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
    const tooLarge = req();
    (tooLarge.headers as any)["content-length"] = String(
      ENROLLMENT_MAX_FILE_BYTES + 65537
    );
    await run(post, tooLarge);
    expect(mock.parser).not.toHaveBeenCalled();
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
    mock.parser.mockImplementationOnce((_req: any, _res: any, callback: any) =>
      callback(new Error("LIMIT_FILE_SIZE PRIVATE"))
    );
    await run(post, req());
    expect(response.status).toHaveBeenCalledWith(400);
    expect(JSON.stringify(response.json.mock.calls)).not.toContain("PRIVATE");
  });
  it("fails closed when the scoped session changes during parsing", async () => {
    mock.family
      .mockResolvedValueOnce(family)
      .mockResolvedValueOnce({ ...family, email: "changed@example.test" });
    await run(post, req());
    expect(mock.put).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(401);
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
