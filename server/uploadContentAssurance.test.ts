import { describe, expect, it } from "vitest";
import { deflateSync } from "node:zlib";
import { APPROVED_UPLOAD_TYPES, identifyUploadContent, UPLOAD_MAX_BYTES } from "./uploadContentAssurance";
import { validateEnrollmentFile } from "./enrollmentSecurity";
import { officeFiles, pngChunk, syntheticCfb, syntheticJpeg, syntheticPdf, syntheticPng, syntheticZip } from "./uploadAssuranceFixtures";

const identify = (bytes: Buffer, extension: string, mime: string, scope: "staff" | "enrollment" = "staff") => identifyUploadContent(bytes, `../../<synthetic>\r\n${extension}`, mime, scope);
const formats = [
  [".pdf", "application/pdf", syntheticPdf],
  [".png", "image/png", syntheticPng()],
  [".jpeg", "image/jpeg", syntheticJpeg],
  ...([".docx", ".xlsx", ".pptx"] as const).map(ext => [ext, Object.entries(APPROVED_UPLOAD_TYPES).find(([, extensions]) => (extensions as readonly string[]).includes(ext))![0], syntheticZip(officeFiles(ext))]),
  ...([".doc", ".xls", ".ppt"] as const).map(ext => [ext, Object.entries(APPROVED_UPLOAD_TYPES).find(([, extensions]) => (extensions as readonly string[]).includes(ext))![0], syntheticCfb(ext)]),
] as [string, string, Buffer][];

describe("AUTH-05 independent, bounded content identification (synthetic bytes only)", () => {
  it.each(formats)("accepts structurally supported %s and derives safe metadata from bytes", (extension, mime, bytes) => {
    expect(identify(bytes, extension, mime)).toMatchObject({ fileName: `synthetic${extension}`, extension, mimeType: mime, sizeBytes: bytes.length, contentHash: expect.stringMatching(/^[a-f0-9]{64}$/) });
  });
  it.each(formats)("rejects MIME/extension spoofing for %s", (_extension, _mime, bytes) => {
    expect(() => identify(bytes, ".html", "text/html")).toThrow();
    expect(() => identify(bytes, ".pdf", "image/png")).toThrow();
    expect(() => identify(Buffer.from('<html><script>alert(1)</script></html>'), _extension, _mime)).toThrow();
    expect(() => identify(Buffer.concat([bytes, Buffer.from("<html>appended polyglot</html>")]), _extension, _mime)).toThrow();
  });
  it("keeps enrollment to PDF/JPEG/PNG and uses the same inspector in its service boundary", () => {
    expect(validateEnrollmentFile(syntheticPdf, "../../<family>.PDF", "application/pdf")).toMatchObject({ fileName: "family.pdf", sizeBytes: syntheticPdf.length });
    expect(validateEnrollmentFile(syntheticJpeg, "scan.JPEG", "image/jpeg").fileName).toBe("scan.jpeg");
    expect(() => identify(syntheticZip(officeFiles(".docx")), ".docx", formats[3][1], "enrollment")).toThrow();
    expect(() => validateEnrollmentFile(Buffer.from([255, 216, 255, 224, 0, 0, 255, 217]), "fake.jpg", "image/jpeg")).toThrow();
  });
  it("rejects truncated, empty, oversized and impossible raster geometry", () => {
    for (const [extension, mime, bytes] of formats) expect(() => identify(bytes.subarray(0, bytes.length - 4), extension, mime)).toThrow();
    expect(() => identify(Buffer.alloc(0), ".pdf", "application/pdf")).toThrow();
    expect(() => identify(Buffer.alloc(UPLOAD_MAX_BYTES + 1), ".pdf", "application/pdf")).toThrow();
    expect(() => identify(syntheticPng(100000, 100000), ".png", "image/png")).toThrow();
  });
  it("validates PNG CRC, decompressed scanline sizes and filter bytes", () => {
    const badCrc = syntheticPng(); badCrc[45] ^= 0xff;
    expect(() => identify(badCrc, ".png", "image/png")).toThrow();
    const prefix = syntheticPng().subarray(0, 33), end = pngChunk("IEND", Buffer.alloc(0));
    for (const data of [Buffer.from([9, 255, 0, 0]), Buffer.from([0]), Buffer.alloc(5)]) {
      expect(() => identify(Buffer.concat([prefix, pngChunk("IDAT", deflateSync(data)), end]), ".png", "image/png")).toThrow();
    }
    expect(() => identify(Buffer.concat([prefix, pngChunk("IHDR", Buffer.alloc(13)), end]), ".png", "image/png")).toThrow();
  });
  it("rejects active PDF names, escaped names, encrypted PDFs and compressed object actions", () => {
    for (const action of ["/JavaScript", "/J#61vaScript", "/SubmitForm", "/Encrypt", "/GoToR", "/EmbeddedFile", "/XFA"]) {
      const bytes = Buffer.from(`%PDF-1.7\n1 0 obj << /Type /Catalog ${action} (evil) >> endobj\n%%EOF`);
      expect(() => identify(bytes, ".pdf", "application/pdf")).toThrow();
    }
    const compressed = deflateSync(Buffer.from("/J#53 (hidden action)"));
    const pdf = Buffer.concat([Buffer.from(`%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n2 0 obj << /Type /ObjStm /Filter /FlateDecode /Length ${compressed.length} >> stream\n`), compressed, Buffer.from("\nendstream\nendobj\n%%EOF")]);
    expect(() => identify(pdf, ".pdf", "application/pdf")).toThrow();
  });
  it("preserves benign PDF compressed object streams and Office printer-setting parts", () => {
    const compressed = deflateSync(Buffer.from("1 0 << /Type /Catalog >>"));
    const pdf = Buffer.concat([Buffer.from(`%PDF-1.7\n2 0 obj << /Type /ObjStm /Filter [/FlateDecode] /Length ${compressed.length} >> stream\n`), compressed, Buffer.from("\nendstream\nendobj\n%%EOF")]);
    expect(identify(pdf, ".pdf", "application/pdf").mimeType).toBe("application/pdf");
    const doc = syntheticZip({ ...officeFiles(".docx"), "word/printerSettings/printerSettings1.bin": Buffer.alloc(32) });
    expect(identify(doc, ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document").extension).toBe(".docx");
  });
  it.each([".docx", ".xlsx", ".pptx"] as const)("rejects %s mismatched package, ZIP bombs, traversal, CRC mismatch and macro/embedded content", extension => {
    const mime = Object.entries(APPROVED_UPLOAD_TYPES).find(([, extensions]) => (extensions as readonly string[]).includes(extension))![0];
    const files = officeFiles(extension);
    for (const extra of [{ "../evil.xml": "<evil/>" }, { "word/vbaProject.bin": "x" }, { "word/embeddings/ole.bin": "x" }, { "external.xml": '<x TargetMode="External"/>' }, { "evil.xml": '<!DOCTYPE x [<!ENTITY a "b">]><x/>' }]) {
      expect(() => identify(syntheticZip({ ...files, ...extra }), extension, mime)).toThrow();
    }
    const malformed = syntheticZip(files); malformed[40] ^= 1;
    expect(() => identify(malformed, extension, mime)).toThrow();
    const bomb = syntheticZip(files), central = bomb.indexOf(Buffer.from("504b0102", "hex")); bomb.writeUInt32LE(100 * 1024 * 1024, central + 24);
    expect(() => identify(bomb, extension, mime)).toThrow();
    expect(() => identify(syntheticZip({ ...files, "readme.txt": "not a document" }).subarray(1), extension, mime)).toThrow();
  });
  it("rejects CFB spoofed application, macro storages, cycles and trailing polyglots", () => {
    expect(() => identify(syntheticCfb(".xls"), ".doc", "application/msword")).toThrow();
    const macro = syntheticCfb(".doc"), name = Buffer.from("VBA\0", "utf16le"); macro.fill(0, 1024 + 256, 1024 + 320); name.copy(macro, 1024 + 256); macro.writeUInt16LE(name.length, 1024 + 256 + 64);
    expect(() => identify(macro, ".doc", "application/msword")).toThrow();
    const cycle = syntheticCfb(".xls"); cycle.writeUInt32LE(1, 512 + 4);
    expect(() => identify(cycle, ".xls", "application/vnd.ms-excel")).toThrow();
  });
  it("decodes XML attribute entities, rejects external active content and malformed XML but preserves ordinary hyperlinks", () => {
    const files = officeFiles(".docx"), mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    for (const xml of ['<Relationships><Relationship TargetMode="&#69;xternal" Type="image" Target="https://attacker.test/pixel"/></Relationships>', '<r><x></r>', '<r x="1" x="2"/>', '<r><x>', '<r><script/></r>']) {
      expect(() => identify(syntheticZip({ ...files, "word/_rels/document.xml.rels": xml }), ".docx", mime)).toThrow();
    }
    const links = '<Relationships><Relationship TargetMode="External" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://universaloneacademy.com/apply"/></Relationships>';
    expect(identify(syntheticZip({ ...files, "word/_rels/document.xml.rels": links }), ".docx", mime).mimeType).toBe(mime);
  });
  it("rejects markup hidden inside PNG ancillary metadata and JPEG comments", () => {
    const source = syntheticPng();
    const embedded = Buffer.concat([source.subarray(0, 33), pngChunk("tEXt", Buffer.from('Comment\0<html><script>evil</script></html>')), source.subarray(33)]);
    expect(() => identify(embedded, ".png", "image/png")).toThrow();
    const text = Buffer.from("<script>evil</script>"), comment = Buffer.alloc(4); comment[0] = 255; comment[1] = 254; comment.writeUInt16BE(text.length + 2, 2);
    expect(() => identify(Buffer.concat([syntheticJpeg.subarray(0, 2), comment, text, syntheticJpeg.subarray(2)]), ".jpg", "image/jpeg")).toThrow();
  });
});
