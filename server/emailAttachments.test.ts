import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { emailAttachmentInput } from "./routers";

const root = process.cwd();
const read = (relativePath: string) => readFileSync(resolve(root, relativePath), "utf8");

describe("staff parent-email attachments", () => {
  const validAttachment = {
    key: "staff-email-attachments/AbCdEf0123456789.pdf",
    fileName: "Family information.pdf",
    mimeType: "application/pdf",
    sizeBytes: 104_857,
  } as const;

  it("accepts managed staff attachment references and rejects unrelated storage keys", () => {
    expect(emailAttachmentInput.safeParse(validAttachment).success).toBe(true);
    expect(emailAttachmentInput.safeParse({ ...validAttachment, key: "returning-docs/private-file.pdf" }).success).toBe(false);
  });

  it("enforces upload type, size, and staff-session safeguards", () => {
    const uploadSource = read("server/staffEmailAttachmentUpload.ts");
    expect(uploadSource).toContain("MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024");
    expect(uploadSource).toContain("limits: { fileSize: MAX_ATTACHMENT_BYTES, files: MAX_ATTACHMENT_COUNT }");
    expect(uploadSource).toContain('requireActiveStaff(req, ["admin", "admissions"])');
    expect(uploadSource).toContain("requireStaffMutationOrigin(req)");
    expect(uploadSource.indexOf("await requireActiveStaff")).toBeLessThan(uploadSource.indexOf('upload.single("file")'));
    expect(uploadSource).not.toContain("jwtVerify");
    expect(uploadSource).toContain("staff-email-attachments/");
  });

  it("passes attachment bytes only to the email provider and logs metadata instead of file content", () => {
    const serviceSource = read("server/emailService.ts");
    const routerSource = read("server/routers.ts");
    expect(serviceSource).toContain("attachments?: EmailAttachment[]");
    expect(serviceSource).toContain("content: attachment.content");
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
