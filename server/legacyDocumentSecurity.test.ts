import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ staff: vi.fn(), db: vi.fn() }));
vi.mock("./staffSessionSecurity", () => ({ requireActiveStaff: mock.staff }));
vi.mock("./db", () => ({ getDb: mock.db }));
vi.mock("./_core/env", () => ({ ENV: { forgeApiUrl: "https://storage.test/", forgeApiKey: "offline-test" } }));
import {
  canonicalLegacyKey, decryptLegacyDocument, downloadLegacyDocument, encryptLegacyDocument,
  inventoryLegacyDocuments, isLegacyEnvelope, legacyDocumentKey, overwriteLegacyObject,
  parseLegacyApplicationDocuments, readLegacyResponse, readLegacyObjectSnapshot, registerLegacyDocumentDownloads, resolveLegacyReference,
} from "./legacyDocumentSecurity";
import { encryptEnrollmentFile } from "./enrollmentSecurity";
const key = "returning-docs/abcdef1234567890_1234abcd.pdf";
const oldKey = "returning-docs/abcdef1234567890.pdf";
const bytes = Buffer.from("%PDF-1.7\nlocal sample only\n%%EOF");
const reference = { key: oldKey, url: `/manus-storage/${key}`, label: "Document" };
function rowDb(rows: any[]) {
  let index = 0;
  return { select: vi.fn(() => ({ from: () => ({ where: () => ({ limit: async () => [rows[Math.min(index++, rows.length - 1)]] }) }) })) };
}
beforeEach(() => { vi.clearAllMocks(); vi.stubEnv("JWT_SECRET", "offline-only-test-secret-at-least-32-bytes"); mock.staff.mockResolvedValue({ id: 1, role: "admin" }); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("legacy authenticated encrypted objects", () => {
  it("derives an AES key from a compatible 22-character platform secret without rotating it", () => {
    vi.stubEnv("JWT_SECRET", "0123456789abcdefghijkl");
    const envelope = encryptLegacyDocument(bytes, key);
    expect(legacyDocumentKey()).toHaveLength(32);
    expect(decryptLegacyDocument(envelope, key)).toEqual(bytes);
  });
  it("uses fresh AES-GCM nonces, key-bound AAD and a purpose separate from enrollment", () => {
    const a = encryptLegacyDocument(bytes, key), b = encryptLegacyDocument(bytes, key);
    expect(a.equals(b)).toBe(false);
    expect(isLegacyEnvelope(a)).toBe(true);
    expect(a.includes(bytes)).toBe(false);
    expect(decryptLegacyDocument(a, key)).toEqual(bytes);
    expect(() => decryptLegacyDocument(a, oldKey)).toThrow();
    a[a.length - 1] ^= 1;
    expect(() => decryptLegacyDocument(a, key)).toThrow();
    expect(() => decryptLegacyDocument(bytes, key)).toThrow();
    expect(() => decryptLegacyDocument(encryptEnrollmentFile(bytes, "packet", "passport"), key)).toThrow();
  });
  it("fails closed for missing/weak configuration and invalid bounds", () => {
    vi.stubEnv("JWT_SECRET", ""); expect(() => legacyDocumentKey()).toThrow();
    vi.stubEnv("JWT_SECRET", "short"); expect(() => encryptLegacyDocument(bytes, key)).toThrow();
    vi.stubEnv("JWT_SECRET", "offline-only-test-secret-at-least-32-bytes");
    expect(() => encryptLegacyDocument(Buffer.alloc(0), key)).toThrow();
    expect(() => encryptLegacyDocument(Buffer.alloc(16 * 1024 * 1024 + 1), key)).toThrow();
  });
  it.each(["../a.pdf", "returning-docs/../a.pdf", "returning-docs/a%2fpdf", "returning-docs/a.pdf?x=1", "returning-docs//a.pdf", "returning-docs/a.pdf\r\nX:a", "RETURNING-DOCS/a.pdf", "enrollment-encrypted/a.bin", "https://external.test/a.pdf"])("rejects noncanonical private key %s", value => {
    expect(() => canonicalLegacyKey(value)).toThrow();
  });
  it("resolves only the exact known helper suffix mismatch, rejects external/ambiguous metadata", () => {
    expect(resolveLegacyReference(oldKey, reference.url)).toEqual({ key, aliases: [oldKey] });
    expect(resolveLegacyReference(null, reference.url)).toEqual({ key, aliases: [] });
    expect(resolveLegacyReference(key, null)).toEqual({ key, aliases: [] });
    expect(() => resolveLegacyReference(oldKey, "/manus-storage/returning-docs/unrelated.pdf")).toThrow();
    expect(() => resolveLegacyReference(oldKey, `https://site.test${reference.url}`)).toThrow();
    expect(() => parseLegacyApplicationDocuments("invalid")).toThrow();
    expect(() => parseLegacyApplicationDocuments("{}" )).toThrow();
    expect(() => parseLegacyApplicationDocuments("[null]" )).toThrow();
  });
  it("inventories both applications and staff CVs including deduped original aliases", () => {
    const inventory = inventoryLegacyDocuments([{ returningDocumentKeys: JSON.stringify([reference, reference]) }], [{ cvKey: oldKey, cvUrl: reference.url }]);
    expect(inventory).toMatchObject({ applicationDocuments: 2, staffDocuments: 1, aliasReferences: 3 });
    expect(inventory.objects).toEqual([{ key, required: true }, { key: oldKey, required: false }]);
  });
  it("limits upstream bytes and rejects missing bodies and truncated lengths", async () => {
    await expect(readLegacyResponse(new Response(bytes))).resolves.toEqual(bytes);
    await expect(readLegacyResponse(new Response(bytes, { headers: { "content-length": "999" } }))).rejects.toThrow();
    await expect(readLegacyResponse(new Response(bytes, { headers: { "content-length": String(20 * 1024 * 1024) } }))).rejects.toThrow();
    await expect(readLegacyResponse(new Response(null, { status: 404 }))).rejects.toThrow();
  });
  it("never obtains storage capability before live role and resource metadata authorization", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    mock.staff.mockRejectedValueOnce(new Error("inactive"));
    await expect(downloadLegacyDocument({} as any, { kind: "applications", id: 1, index: 0 })).rejects.toThrow();
    expect(mock.db).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled();
    mock.db.mockResolvedValue(rowDb([{ returningDocumentKeys: JSON.stringify([reference]), isDeleted: true }]));
    await expect(downloadLegacyDocument({} as any, { kind: "applications", id: 1, index: 0 })).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
    expect(mock.staff).toHaveBeenLastCalledWith({}, ["admin", "admissions"]);
  });
  it("decrypts only DB-selected objects and rechecks account + record after fetch", async () => {
    const encrypted = encryptLegacyDocument(bytes, key);
    const fetch = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://objects.test/private" })))
      .mockResolvedValueOnce(new Response(encrypted)); vi.stubGlobal("fetch", fetch);
    mock.db.mockResolvedValue(rowDb([{ returningDocumentKeys: JSON.stringify([reference]), isDeleted: false }]));
    await expect(downloadLegacyDocument({} as any, { kind: "applications", id: 1, index: 0 })).resolves.toEqual({ bytes, extension: ".pdf" });
    expect(mock.staff).toHaveBeenCalledTimes(2);
    expect(String(fetch.mock.calls[0][0])).toContain(encodeURIComponent(key));
    const fetch2 = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://objects.test/private" })))
      .mockResolvedValueOnce(new Response(encrypted)); vi.stubGlobal("fetch", fetch2);
    mock.db.mockResolvedValue(rowDb([{ returningDocumentKeys: JSON.stringify([reference]), isDeleted: false }, { returningDocumentKeys: "[]", isDeleted: false }]));
    await expect(downloadLegacyDocument({} as any, { kind: "applications", id: 1, index: 0 })).rejects.toThrow();
  });
  it("uses exact-key conditional PUT and refuses plaintext before any capability request", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://objects.test/private" })))
      .mockResolvedValueOnce(new Response(null, { status: 200 })); vi.stubGlobal("fetch", fetch);
    await expect(overwriteLegacyObject(key, bytes, '"sample-etag"')).rejects.toThrow(); expect(fetch).not.toHaveBeenCalled();
    const envelope = encryptLegacyDocument(bytes, key);
    await overwriteLegacyObject(key, envelope, '"sample-etag"');
    expect(new URL(String(fetch.mock.calls[0][0])).searchParams.get("path")).toBe(key);
    expect(fetch.mock.calls[1][1]).toMatchObject({ method: "PUT", headers: { "If-Match": '"sample-etag"', "Content-Type": "application/octet-stream" } });
  });
  it("changes only unsigned read URL cache keys and never breaks signed capabilities", async () => {
    for (const signed of [false, true]) {
      const url = `https://objects.test/private${signed ? "?Expires=123&Signature=synthetic&Key-Pair-Id=test" : ""}`;
      const fetch = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ url })))
        .mockResolvedValueOnce(new Response(bytes, { headers: { etag: '"synthetic"' } }));
      vi.stubGlobal("fetch", fetch);
      await expect(readLegacyObjectSnapshot(key)).resolves.toMatchObject({ bytes, etag: '"synthetic"' });
      const actual = new URL(String(fetch.mock.calls[1][0]));
      if (signed) expect(actual.href).toBe(url);
      else expect(actual.searchParams.get("_uoia_private_read")).toMatch(/^[a-f0-9]{24}$/);
      expect(fetch.mock.calls[1][1]).toMatchObject({ cache: "no-store", headers: { "Accept-Encoding": "identity", "Cache-Control": "no-cache, no-store" } });
    }
  });
  it("permits explicit immutable-key writes of verified ciphertext only, without inventing a wildcard validator", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://objects.test/private" })))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    await expect(overwriteLegacyObject(key, bytes, null)).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
    await expect(overwriteLegacyObject(key, encryptLegacyDocument(bytes, key), "*")).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
    await overwriteLegacyObject(key, encryptLegacyDocument(bytes, key), null);
    expect(fetch.mock.calls[1][1].headers).not.toHaveProperty("If-Match");
    expect(fetch.mock.calls[1][1]).toMatchObject({ method: "PUT", headers: { "Content-Type": "application/octet-stream", "Cache-Control": "private, no-store, max-age=0" } });
  });
  it("sends safe private attachment headers and never redirects", async () => {
    const routes = new Map<string, any>(); registerLegacyDocumentDownloads({ get: (p: string, h: any) => routes.set(p, h) } as any);
    const fetch = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://objects.test/private" })))
      .mockResolvedValueOnce(new Response(encryptLegacyDocument(bytes, key))); vi.stubGlobal("fetch", fetch);
    mock.db.mockResolvedValue(rowDb([{ cvKey: oldKey, cvUrl: reference.url }]));
    const res: any = { setHeader: vi.fn(), send: vi.fn(), json: vi.fn(), status: vi.fn() }; res.status.mockReturnValue(res);
    await routes.get("/api/legacy-documents/staff-applications/:id/cv")({ params: { id: "1" }, headers: {} }, res);
    expect(mock.staff).toHaveBeenCalledWith(expect.anything(), ["admin"]);
    expect(res.send).toHaveBeenCalledWith(bytes);
    expect(res.setHeader).toHaveBeenCalledWith("X-Content-Type-Options", "nosniff");
    expect(res.setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store, max-age=0");
    expect(res.setHeader).toHaveBeenCalledWith("Content-Security-Policy", expect.stringContaining("sandbox"));
    expect(res.setHeader).toHaveBeenCalledWith("Content-Disposition", 'attachment; filename="legacy-resume.pdf"');
  });
});
