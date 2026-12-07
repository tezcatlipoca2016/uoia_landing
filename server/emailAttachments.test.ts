import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ multer: vi.fn(), getDb: vi.fn(), fetch: vi.fn() }));
vi.mock("multer", () => ({
  default: Object.assign(mocks.multer.mockReturnValue({ single: vi.fn() }), { memoryStorage: () => ({}) }),
}));
vi.mock("./db", async importOriginal => ({
  ...await importOriginal<typeof import("./db")>(),
  getDb: mocks.getDb,
}));
import { emailAttachmentInput } from "./routers";
import { registerStaffEmailAttachmentUpload } from "./staffEmailAttachmentUpload";
import { syntheticPdf } from "./uploadAssuranceFixtures";

const root = process.cwd();
const read = (relativePath: string) => readFileSync(resolve(root, relativePath), "utf8");

beforeEach(() => {
  mocks.fetch.mockClear();
  mocks.getDb.mockClear();
  mocks.fetch.mockImplementation(() => { throw new Error("Unexpected outbound request in attachment contract regression"); });
  mocks.getDb.mockImplementation(() => { throw new Error("Unexpected database access in attachment contract regression"); });
  vi.stubGlobal("fetch", mocks.fetch);
});
afterEach(() => {
  expect(mocks.fetch).not.toHaveBeenCalled();
  expect(mocks.getDb).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

describe("staff parent-email attachments", () => {
  const validAttachment = {
    key: "staff-email-attachments/AbCdEf0123456789.pdf",
    fileName: "Family information.pdf",
    mimeType: "application/pdf",
    sizeBytes: syntheticPdf.length,
  } as const;

  it("accepts managed staff attachment references and rejects unrelated storage keys", () => {
    expect(emailAttachmentInput.safeParse(validAttachment).success).toBe(true);
    expect(emailAttachmentInput.safeParse({ ...validAttachment, key: "returning-docs/private-file.pdf" }).success).toBe(false);
  });

  it("enforces upload type, size, and staff-session safeguards", () => {
    const uploadSource = read("server/staffEmailAttachmentUpload.ts");
    // Inspect actual Multer options, not their previous one-line formatting.
    expect(registerStaffEmailAttachmentUpload).toBeTypeOf("function");
    const options = mocks.multer.mock.calls[0][0];
    expect(options.limits).toEqual({
      fileSize: 10 * 1024 * 1024, files: 1,
      fields: 0, parts: 2, fieldSize: 0, fieldNameSize: 60, headerPairs: 40,
    });
    for (const mimetype of ["application/pdf", "image/jpeg", "image/png", "application/msword", "application/vnd.ms-excel", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.openxmlformats-officedocument.presentationml.presentation"]) {
      const callback = vi.fn();
      options.fileFilter({}, { mimetype }, callback);
      expect(callback).toHaveBeenCalledWith(null, true);
    }
    for (const mimetype of ["text/html", "application/javascript", "image/svg+xml", "application/octet-stream"]) {
      const callback = vi.fn();
      options.fileFilter({}, { mimetype }, callback);
      expect(callback).toHaveBeenCalledWith(expect.any(Error));
    }
    expect(uploadSource).toContain('requireActiveStaff(req, ["admin", "admissions"])');
    expect(uploadSource).toContain("requireStaffMutationOrigin(req)");
    expect(uploadSource.indexOf("await requireActiveStaff")).toBeLessThan(uploadSource.indexOf('upload.single("file")'));
    expect(uploadSource).not.toContain("jwtVerify");
    expect(uploadSource).toContain("staff-email-attachments/");
  });

  it.each([
    { mimeType: "text/html" },
    { mimeType: "image/svg+xml" },
    { sizeBytes: 0 },
    { sizeBytes: -1 },
    { sizeBytes: 1.5 },
    { sizeBytes: 10 * 1024 * 1024 + 1 },
  ])("rejects invalid attachment metadata %j", invalid => {
    expect(emailAttachmentInput.safeParse({ ...validAttachment, ...invalid }).success).toBe(false);
  });

  it("passes attachment bytes only to the email provider and logs metadata instead of file content", () => {
    const serviceSource = read("server/emailService.ts");
    const routerSource = read("server/routers.ts");
    expect(serviceSource).toContain("attachments?: EmailAttachment[]");
    expect(serviceSource).toContain("content: attachment.content");
    expect(routerSource).toContain("MAX_EMAIL_ATTACHMENTS = 3");
    expect(routerSource).toContain("MAX_EMAIL_ATTACHMENT_TOTAL_BYTES = 25 * 1024 * 1024");
    expect(routerSource).toContain("prepareEmailAttachments");
    expect(routerSource).toContain("attachmentAuditMetadata");
    expect(routerSource).toContain("attachments: attachmentMetadata");
  });

  it("offers attachment review for individual and bulk parent emails", () => {
    const replySource = read("client/src/pages/AdminDashboard.tsx");
    const bulkSource = read("client/src/components/BulkParentEmailPanel.tsx");
    expect(replySource).toContain("<EmailAttachmentPicker");
    expect(replySource).toContain("attachments={attachments}");
    expect(bulkSource).toContain("<EmailAttachmentPicker");
    expect(bulkSource).toContain("attachments: attachments.length > 0 ? attachments : undefined");
    expect(bulkSource).toContain("Final email review");
  });
});
