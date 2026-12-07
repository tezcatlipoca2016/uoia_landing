import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
vi.mock("./staffSessionSecurity", () => ({ requireActiveStaff: vi.fn() }));
vi.mock("./db", () => ({ getDb: vi.fn() }));
import { encryptLegacyDocument, LegacyAliasUnavailableError } from "./legacyDocumentSecurity";
import { parseMigrationOptions, runLegacyMigration } from "../scripts/encrypt-legacy-documents";
import {
  ALL_CHECKS, MIGRATION_CHECKS, INVENTORY_GROUPS,
  assertStorageMigrationReadiness, createOpenStorageManifest, evaluateStorageClosure, readStorageManifest,
  type LegacyStorageManifest,
} from "../scripts/legacy-storage-closure";

const directories: string[] = [];
const at = (minute: number) => new Date(Date.UTC(2026, 11, 7, 8, minute)).toISOString();
function confirm(manifest: LegacyStorageManifest, name: typeof ALL_CHECKS[number], minute: number) {
  manifest.checks[name] = { status: "confirmed", evidenceRef: "EVIDENCE_SYNTHETIC", confirmedAt: at(minute) };
}
function readyManifest(closed = false) {
  const manifest = createOpenStorageManifest();
  manifest.generatedAt = at(59);
  for (const name of INVENTORY_GROUPS) {
    const group = manifest.inventory[name];
    group.protected = group.discovered;
    group.unresolved = 0;
  }
  MIGRATION_CHECKS.forEach((name, minute) => confirm(manifest, name, minute));
  if (closed) {
    confirm(manifest, "migrationIntegrity", 20);
    confirm(manifest, "finalScopedInvalidation", 21);
    confirm(manifest, "boundedUnauthorizedDenial", 22);
    confirm(manifest, "authorizedRoleAndByteIntegrity", 22);
    confirm(manifest, "recoveryRetention", 23);
    confirm(manifest, "incidentFollowThrough", 23);
    confirm(manifest, "ownerSignoff", 24);
  }
  return manifest;
}
beforeEach(() => vi.stubEnv("JWT_SECRET", "synthetic-storage-safety-secret-only"));
afterEach(async () => {
  vi.unstubAllEnvs(); vi.unstubAllGlobals();
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })));
});

describe("offline legacy storage closure evidence", () => {
  it("starts open with the seven historical references and seven unresolved aliases; zero versions is not provider proof", () => {
    const manifest = createOpenStorageManifest();
    expect(manifest.databaseInventory).toEqual({ requiredKeys: 7, aliasKeys: 7 });
    const result = evaluateStorageClosure(manifest);
    expect(result).toMatchObject({ status: "open", migrationReady: false, closureReady: false });
    expect(result.migrationBlockers).toContain("check:providerAuthoritativeInventory");
  });
  it("separates migration readiness from incident closure and never self-certifies provider evidence", () => {
    expect(evaluateStorageClosure(readyManifest())).toMatchObject({ status: "migration-ready", migrationReady: true, closureReady: false });
    expect(evaluateStorageClosure(readyManifest(true))).toMatchObject({ status: "closure-evidence-complete", closureReady: true,
      evidenceBasis: "operator-attested-consistency-only" });
  });
  it.each(["inaccessible", "privateUnverified", "publicCiphertext", "publicPlaintext", "unresolved"] as const)("does not conflate %s with protected or absent", classification => {
    const manifest = readyManifest(true);
    manifest.inventory.aliases.protected--;
    manifest.inventory.aliases[classification]++;
    expect(evaluateStorageClosure(manifest)).toMatchObject({ closureReady: false, migrationReady: false });
  });
  it("permits only provider-attested absence for an alias, never an absent required document", () => {
    const manifest = readyManifest(true);
    manifest.inventory.aliases.protected--;
    manifest.inventory.aliases.authoritativelyAbsent++;
    expect(evaluateStorageClosure(manifest).closureReady).toBe(true);
    manifest.checks.providerAuthoritativeInventory = { status: "open", evidenceRef: null, confirmedAt: null };
    expect(evaluateStorageClosure(manifest).closureReady).toBe(false);
    const absent = readyManifest(true);
    absent.inventory.requiredReferences.protected--;
    absent.inventory.requiredReferences.authoritativelyAbsent++;
    expect(evaluateStorageClosure(absent).migrationBlockers).toContain("inventory:required-reference-absent");
  });
  it.each(["versions", "orphans", "alternateCapabilities"] as const)("blocks unresolved %s beyond DB references", name => {
    const manifest = readyManifest(true);
    manifest.inventory[name].discovered++;
    manifest.inventory[name].unresolved++;
    expect(evaluateStorageClosure(manifest).closureBlockers).toEqual([]);
    expect(evaluateStorageClosure(manifest).closureReady).toBe(false);
  });
  it("rejects missing classifications, unrecognized fields, raw keys, URLs and free-form evidence", () => {
    const manifest = readyManifest();
    manifest.inventory.aliases.discovered++;
    expect(() => evaluateStorageClosure(manifest)).toThrow();
    expect(() => evaluateStorageClosure({ ...readyManifest(), key: "returning-docs/synthetic.pdf" })).toThrow();
    for (const evidenceRef of ["https://example.invalid/private", "returning-docs/synthetic.pdf", "person@example.invalid"]) {
      const invalid = readyManifest();
      invalid.checks.originProtection.evidenceRef = evidenceRef;
      expect(() => evaluateStorageClosure(invalid)).toThrow();
    }
  });
  it("cannot silently drop the historical alias baseline or newly discovered DB references", () => {
    const manifest = readyManifest(true);
    manifest.databaseInventory.aliasKeys = 0;
    expect(evaluateStorageClosure(manifest).migrationBlockers).toContain("inventory:historical-baseline-not-reconciled");
    const expanded = readyManifest(true);
    expanded.databaseInventory.requiredKeys++;
    expect(evaluateStorageClosure(expanded).migrationBlockers).toContain("inventory:database-coverage-incomplete");
  });
  it.each([
    ["authoritativeOriginRead", 0], ["originProtection", 0], ["capabilityProtection", 0], ["supportedWriteAndReadback", 0],
    ["migrationAuthorization", 0], ["migrationIntegrity", 1], ["finalScopedInvalidation", 2],
    ["boundedUnauthorizedDenial", 20], ["authorizedRoleAndByteIntegrity", 20], ["ownerSignoff", 21],
  ] as const)("rejects out-of-order %s evidence", (name, minute) => {
    const manifest = readyManifest(true);
    confirm(manifest, name, minute);
    const result = evaluateStorageClosure(manifest);
    expect([...result.migrationBlockers, ...result.closureBlockers]).toContain(`order:${name}`);
    expect(result.closureReady).toBe(false);
  });
  it("rejects confirmations later than the manifest and unproved confirmed states", () => {
    const manifest = readyManifest(true);
    manifest.generatedAt = at(10);
    expect(evaluateStorageClosure(manifest).closureReady).toBe(false);
    manifest.checks.originProtection.evidenceRef = null;
    expect(() => evaluateStorageClosure(manifest)).toThrow();
  });
  it("binds provider-readiness claims to the current DB inventory totals", () => {
    const objects = Array.from({ length: 14 }, (_, n) => ({ required: n < 7 }));
    expect(() => assertStorageMigrationReadiness(readyManifest(), { objects })).not.toThrow();
    expect(() => assertStorageMigrationReadiness(readyManifest(), { objects: objects.slice(1) })).toThrow("no longer matches");
  });
  it("reads only bounded regular sanitized manifests, refuses symlinks and oversized inputs", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "legacy-closure-synthetic-")); directories.push(dir);
    const file = path.join(dir, "manifest.json");
    await writeFile(file, JSON.stringify(readyManifest()));
    expect((await readStorageManifest(file)).scope).toBe("uoia-historical-legacy-documents");
    const link = path.join(dir, "link.json"); await symlink(file, link);
    await expect(readStorageManifest(link)).rejects.toThrow();
    await writeFile(file, " ".repeat(65_537));
    await expect(readStorageManifest(file)).rejects.toThrow();
    await expect(readStorageManifest("relative.json")).rejects.toThrow();
  });
  it("returns nonzero for open/invalid evidence, exit zero only for consistent operator attestations, and never echoes input errors", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "legacy-closure-cli-synthetic-")); directories.push(dir);
    const file = path.join(dir, "manifest.json");
    const script = path.resolve(import.meta.dirname, "../scripts/legacy-storage-closure.ts");
    const run = () => spawnSync(process.execPath, ["--import", "tsx", script, "--check", file], { encoding: "utf8", timeout: 10_000 });
    await writeFile(file, JSON.stringify(createOpenStorageManifest()));
    const open = run();
    expect(open.status).toBe(2);
    expect(JSON.parse(open.stdout)).toMatchObject({ status: "open", closureReady: false });
    await writeFile(file, JSON.stringify(readyManifest(true)));
    const complete = run();
    expect(complete.status).toBe(0);
    expect(JSON.parse(complete.stdout)).toMatchObject({ evidenceBasis: "operator-attested-consistency-only", closureReady: true });
    await writeFile(file, JSON.stringify({ untrusted: "synthetic-sensitive-input-must-not-be-echoed" }));
    const invalid = run();
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).not.toContain("synthetic-sensitive-input");
    expect(JSON.parse(invalid.stderr)).toMatchObject({ status: "open" });
  });
});

describe("migration reference scans are not closure", () => {
  const key = "returning-docs/synthetic_1234abcd.pdf";
  const alias = "returning-docs/synthetic.pdf";
  const inventory = { objects: [{ key, required: true }, { key: alias, required: false }], applicationDocuments: 1, staffDocuments: 0, aliasReferences: 1 };
  it("refuses default real storage IO before a secret, recovery, or network is touched", async () => {
    vi.stubEnv("JWT_SECRET", "");
    const fetch = vi.fn(() => { throw new Error("Network must not run"); }); vi.stubGlobal("fetch", fetch);
    await expect(runLegacyMigration(inventory, { mode: "verify" })).rejects.toThrow();
    await expect(runLegacyMigration(inventory, { mode: "apply", confirmed: true, backupDir: "/never-created-synthetic" })).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([403, 404])("marks a %s alias incomplete even when the required ciphertext verifies", async status => {
    const envelope = encryptLegacyDocument(Buffer.from("synthetic-only document"), key);
    const io = { read: vi.fn(async (requested: string) => {
      if (requested === alias) { if (status === 403) throw new LegacyAliasUnavailableError(); return null; }
      return { bytes: Buffer.from(envelope), etag: '"synthetic"' };
    }), overwrite: vi.fn() };
    const result = await runLegacyMigration(inventory, { mode: "verify" }, io);
    expect(result).toMatchObject({ encrypted: 1, verified: 1, referenceVerification: "incomplete", incidentClosure: "open",
      missingAliases: status === 404 ? 1 : 0, unavailableAliases: status === 403 ? 1 : 0 });
    expect(io.overwrite).not.toHaveBeenCalled();
  });
  it("keeps incident closure open even when every known reference is decrypt-verified", async () => {
    const io = { read: vi.fn(async (requested: string) => ({
      bytes: encryptLegacyDocument(Buffer.from("synthetic-only document"), requested), etag: '"synthetic"',
    })), overwrite: vi.fn() };
    expect(await runLegacyMigration(inventory, { mode: "verify" }, io)).toMatchObject({ referenceVerification: "verified", incidentClosure: "open" });
  });
  it("does not use readiness assertions to bypass real alias denial or inventory mismatch", async () => {
    const io = { read: vi.fn(), overwrite: vi.fn() };
    await expect(runLegacyMigration(inventory, { mode: "verify", readinessManifest: readyManifest() }, io)).rejects.toThrow("no longer matches");
    expect(io.read).not.toHaveBeenCalled();
  });
  it.each([403, 404])("stops an approved apply before first overwrite when a %s alias contradicts readiness evidence", async status => {
    const objects = Array.from({ length: 14 }, (_, n) => ({ key: `returning-docs/synthetic-${n}.pdf`, required: n < 7 }));
    const dir = await mkdtemp(path.join(tmpdir(), "legacy-closure-apply-synthetic-")); directories.push(dir);
    const io = { read: vi.fn(async (requested: string, optional?: boolean) => {
      if (optional) { if (status === 403) throw new LegacyAliasUnavailableError(); return null; }
      return { bytes: Buffer.from("synthetic-only document"), etag: '"synthetic"' };
    }), overwrite: vi.fn() };
    await expect(runLegacyMigration({ ...inventory, objects }, { mode: "apply", confirmed: true, backupDir: dir,
      readinessManifest: readyManifest() }, io)).rejects.toThrow("Alias preflight unresolved");
    expect(io.overwrite).not.toHaveBeenCalled();
  });
  it("accepts only explicit absolute readiness paths on non-dry runs", () => {
    expect(parseMigrationOptions(["--verify", "--readiness-manifest", "/tmp/synthetic-manifest.json"])).toMatchObject({ readinessManifestPath: "/tmp/synthetic-manifest.json" });
    for (const args of [["--verify", "--readiness-manifest"], ["--verify", "--readiness-manifest", "relative.json"],
      ["--dry-run", "--readiness-manifest", "/tmp/synthetic.json"], ["--verify", "--readiness-manifest", "/tmp/a", "--readiness-manifest", "/tmp/b"]])
      expect(() => parseMigrationOptions(args)).toThrow();
  });
});
