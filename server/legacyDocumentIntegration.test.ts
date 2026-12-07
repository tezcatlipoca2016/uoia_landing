import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
vi.mock("./legacyDocumentSecurity", () => ({ registerLegacyDocumentDownloads: vi.fn() }));
import { isPublicStorageKey, registerStorageProxy } from "./_core/storageProxy";
import { registerReturningDocUpload } from "./returningDocUpload";
import { registerLegacyDocumentDownloads } from "./legacyDocumentSecurity";

describe("legacy upload retirement and storage boundary", () => {
  it.each(["returning-docs/a.pdf", "enrollment-encrypted/packet/a.bin", "staff-email-attachments/a.docx", "%72eturning-docs/a.pdf", "%2572eturning-docs/a.pdf", "returning-docs%2fa.pdf", "returning-docs%5ca.pdf", "RETURNING-DOCS/a.pdf", "public/../returning-docs/a.pdf", "//returning-docs/a.pdf", "returning-docs", "%bad%", "public/a.png?x=1"])("denies private/malformed storage path %s", key => expect(isPublicStorageKey(key)).toBe(false));
  it.each(["cms-media/image.png", "images/public-campus.jpg", "family-materials/guide.pdf", "image_a1b2c3d4.png"])("preserves public asset %s", key => expect(isPublicStorageKey(key)).toBe(true));
  it("never presigns denied namespaces", async () => {
    let handler: any; registerStorageProxy({ get: (_p: any, h: any) => { handler = h; } } as any);
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    const res: any = { set: vi.fn(), status: vi.fn(), send: vi.fn() }; res.status.mockReturnValue(res);
    await handler({ params: { 0: "returning-docs/a.pdf" } }, res);
    expect(res.status).toHaveBeenCalledWith(404); expect(fetch).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it("returns 410 without multipart parsing/storage writes and registers the private handlers", () => {
    let handler: any; registerReturningDocUpload({ post: (_p: any, h: any) => { handler = h; } } as any);
    const res: any = { setHeader: vi.fn(), status: vi.fn(), json: vi.fn() }; res.status.mockReturnValue(res);
    handler({ body: "untrusted" }, res);
    expect(res.status).toHaveBeenCalledWith(410);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ enrollmentUrl: "/enrollment", errorEs: expect.any(String) }));
    expect(registerLegacyDocumentDownloads).toHaveBeenCalled();
  });
  it("keeps public application fields and returning tuition but no raw uploader/autofill", () => {
    const source = readFileSync(new URL("../client/src/pages/Apply.tsx", import.meta.url), "utf8");
    expect(source).not.toContain("/api/upload-returning-doc");
    expect(source).not.toContain("data.parentName");
    expect(source).not.toContain("required={!isReturning}");
    expect(source).toContain('href="/enrollment"');
    expect(source).toContain("Abrir inscripción protegida");
    expect(source).toContain("Open protected enrollment");
    expect(source).toContain("tuitionCurrency"); expect(source).toContain("scholarshipAttendanceViolation");
    expect(source).toContain("studentLastName,"); expect(source).toContain("parentName,");
  });
});
