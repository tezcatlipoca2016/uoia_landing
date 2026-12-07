import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, readdir, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
vi.mock("./staffSessionSecurity", () => ({ requireActiveStaff: vi.fn() }));
vi.mock("./db", () => ({ getDb: vi.fn() }));
import { decryptLegacyDocument, encryptLegacyDocument, inventoryLegacyDocuments, isLegacyEnvelope, LegacyAliasUnavailableError } from "./legacyDocumentSecurity";
import { parseMigrationOptions, runLegacyMigration } from "../scripts/encrypt-legacy-documents";
const key = "returning-docs/local_1234abcd.pdf", alias = "returning-docs/local.pdf";
const sample = () => Buffer.from("local synthetic document bytes, never live data");
const inventory = () => inventoryLegacyDocuments([{ returningDocumentKeys: JSON.stringify([{ key: alias, url: `/manus-storage/${key}` }]) }], []);
const directories: string[] = [];
async function directory() { const dir = await mkdtemp(path.join(tmpdir(), "legacy-security-test-")); directories.push(dir); return dir; }
function storage(objects: Map<string, Buffer>) {
  const io = {
    read: vi.fn(async (k: string, optional?: boolean) => {
      const data = objects.get(k);
      if (!data) { if (optional) return null; throw new Error("missing synthetic object"); }
      return { bytes: Buffer.from(data), etag: '"synthetic-etag"' };
    }),
    overwrite: vi.fn(async (k: string, data: Buffer, _etag: string) => { objects.set(k, Buffer.from(data)); }),
  };
  return io;
}
beforeEach(() => { vi.stubEnv("JWT_SECRET", "offline-only-test-secret-at-least-32-bytes"); });
afterEach(async () => { vi.unstubAllEnvs(); await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true }))); });
describe("parent-run legacy encryption migration", () => {
  it("defaults to metadata-only dry-run with zero document reads or writes", async () => {
    const io = storage(new Map());
    expect(parseMigrationOptions([])).toEqual({ mode: "dry-run", backupDir: undefined, confirmed: false });
    const result = await runLegacyMigration(inventory(), { mode: "dry-run" }, io);
    expect(result).toMatchObject({ applicationDocuments: 1, uniqueKnownKeys: 2, inspected: 0, overwritten: 0 });
    expect(io.read).not.toHaveBeenCalled(); expect(io.overwrite).not.toHaveBeenCalled();
  });
  it.each([["--apply"], ["--apply", "--confirm-encrypt-in-place"], ["--apply", "--backup-dir", "/tmp/test"], ["--apply", "--backup-dir", "relative", "--confirm-encrypt-in-place"], ["--verify", "--apply"], ["--unknown"], ["--dry-run", "--backup-dir", "/tmp/test"]])("rejects unsafe CLI options %j", args => expect(() => parseMigrationOptions(args)).toThrow());
  it("permits an explicit content-hash condition only for an approved immutable-key apply", async () => {
    const flag = "--confirmed-immutable-keys-content-hash-guard";
    expect(() => parseMigrationOptions(["--verify", flag])).toThrow();
    const dir = await directory();
    const options = parseMigrationOptions(["--apply", "--confirm-encrypt-in-place", "--backup-dir", dir, flag]);
    const io = storage(new Map([[key, sample()]]));
    await runLegacyMigration(inventory(), options, io);
    expect(io.overwrite).toHaveBeenCalledWith(key, expect.any(Buffer), null);
    expect((await readdir(dir)).length).toBe(1);
  });
  it("encrypts actual suffixed keys and any existing aliases in place with private encrypted recovery", async () => {
    const objects = new Map([[key, sample()], [alias, sample()]]), io = storage(objects), dir = await directory();
    const result = await runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, io);
    expect(result).toMatchObject({ backups: 2, overwritten: 2, verified: 2 });
    expect(Array.from(objects.keys())).toEqual([key, alias]);
    for (const [k, data] of objects) {
      expect(isLegacyEnvelope(data)).toBe(true);
      expect(decryptLegacyDocument(data, k)).toEqual(sample());
    }
    const files = await readdir(dir); expect(files).toHaveLength(2);
    for (const name of files) {
      expect(name).toMatch(/^[a-f0-9]{64}\.ul01$/);
      const file = path.join(dir, name), data = await readFile(file);
      expect(data.includes(sample())).toBe(false); expect(isLegacyEnvelope(data)).toBe(true);
      expect((await stat(file)).mode & 0o077).toBe(0);
    }
    expect(io.overwrite.mock.calls.map(call => call[0])).toEqual([key, alias]);
    // All recovery files exist before any remote overwrite, and logs do not include identifiers.
    const again = await runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, io);
    expect(again.overwritten).toBe(0);
    expect((await readdir(dir)).length).toBe(2);
  });
  it("ignores only absent unsuffixed aliases, never absent required actual objects", async () => {
    const objects = new Map([[key, sample()]]), io = storage(objects), dir = await directory();
    const result = await runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, io);
    expect(result).toMatchObject({ missingAliases: 1, overwritten: 1 });
    const missing = storage(new Map());
    await expect(runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, missing)).rejects.toThrow();
    expect(missing.overwrite).not.toHaveBeenCalled();
  });
  it("separately reports a denied stub alias, never calls it missing, and still protects actual documents", async () => {
    const io = storage(new Map([[key, sample()]])), dir = await directory();
    const read = io.read.getMockImplementation()!;
    io.read.mockImplementation(async (k: string, optional?: boolean) => {
      if (k === alias && optional) throw new LegacyAliasUnavailableError();
      return read(k, optional);
    });
    const result = await runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, io);
    expect(result).toMatchObject({ unavailableAliases: 1, missingAliases: 0, overwritten: 1, verified: 1 });
    io.read.mockRejectedValue(new LegacyAliasUnavailableError());
    await expect(runLegacyMigration(inventory(), { mode: "verify" }, io)).rejects.toThrow();
  });
  it("performs read-only ciphertext verification and fails closed on plaintext", async () => {
    const objects = new Map([[key, encryptLegacyDocument(sample(), key)]]), io = storage(objects);
    await expect(runLegacyMigration(inventory(), { mode: "verify" }, io)).resolves.toMatchObject({ encrypted: 1, verified: 1 });
    expect(io.overwrite).not.toHaveBeenCalled();
    objects.set(key, sample());
    await expect(runLegacyMigration(inventory(), { mode: "verify" }, io)).rejects.toThrow("Unencrypted");
    expect(io.overwrite).not.toHaveBeenCalled();
  });
  it("preflights every object before first write and retains encrypted recovery on failure", async () => {
    const otherKey = "returning-docs/another.pdf";
    const all = inventoryLegacyDocuments([{ returningDocumentKeys: JSON.stringify([{ key }, { key: otherKey }]) }], []);
    const io = storage(new Map([[key, sample()]])), dir = await directory();
    await expect(runLegacyMigration(all, { mode: "apply", confirmed: true, backupDir: dir }, io)).rejects.toThrow();
    expect(io.overwrite).not.toHaveBeenCalled();
    const files = await readdir(dir); expect(files).toHaveLength(1);
    expect(isLegacyEnvelope(await readFile(path.join(dir, files[0])))).toBe(true);
  });
  it("rejects corrupted existing envelopes instead of encrypting them twice", async () => {
    const encrypted = encryptLegacyDocument(sample(), key); encrypted[encrypted.length - 1] ^= 1;
    const io = storage(new Map([[key, encrypted]])), dir = await directory();
    await expect(runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, io)).rejects.toThrow();
    expect(io.overwrite).not.toHaveBeenCalled();
  });
  it("detects remote changes and refuses overwrite while preserving encrypted recovery", async () => {
    const objects = new Map([[key, sample()]]), io = storage(objects), dir = await directory();
    const normalRead = io.read.getMockImplementation()!;
    let calls = 0;
    io.read.mockImplementation(async (k: string, optional?: boolean) => {
      if (k === key && ++calls === 2) objects.set(key, Buffer.from("changed synthetic content"));
      return normalRead(k, optional);
    });
    await expect(runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, io)).rejects.toThrow("changed");
    expect(io.overwrite).not.toHaveBeenCalled();
    expect((await readdir(dir)).length).toBe(1);
  });
  it("fails closed when overwrite/readback does not match, with recovery already durable", async () => {
    const io = storage(new Map([[key, sample()]])), dir = await directory();
    io.overwrite.mockImplementation(async () => { /* Simulate a backend that ignores the write. */ });
    await expect(runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, io)).rejects.toThrow("verification");
    expect((await readdir(dir)).length).toBe(1);
  });
  it("requires backend ETags and an owner-private directory before writes", async () => {
    const io = storage(new Map([[key, sample()]])), dir = await directory();
    io.read.mockResolvedValue({ bytes: sample(), etag: null } as any);
    await expect(runLegacyMigration(inventory(), { mode: "apply", confirmed: true, backupDir: dir }, io)).rejects.toThrow("Conditional");
    expect(io.overwrite).not.toHaveBeenCalled();
  });
});
