#!/usr/bin/env -S npx tsx
/**
 * Parent/operator-run ONLY. No network or DB access occurs merely by importing this module.
 * Default --dry-run reads only DB metadata, never document bytes, and logs counts only.
 * Do not use storagePut: it appends a suffix and would leave the original plaintext exposed.
 */
import { createHash, createHmac } from "node:crypto";
import { constants } from "node:fs";
import { lstat, mkdir, open, realpath, rmdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertStorageMigrationReadiness, readStorageManifest, type LegacyStorageManifest,
} from "./legacy-storage-closure";
import {
  decryptLegacyDocument, encryptLegacyDocument, inventoryLegacyDocuments,
  isLegacyEnvelope, legacyDocumentKey, overwriteLegacyObject, readLegacyObjectSnapshot,
  LegacyAliasUnavailableError,
  type LegacyInventory,
} from "../server/legacyDocumentSecurity";

export type MigrationOptions = { mode: "dry-run" | "verify" | "apply"; backupDir?: string; confirmed?: boolean; writeCondition?: "content-hash"; readinessManifestPath?: string; readinessManifest?: LegacyStorageManifest };
export type MigrationCounts = {
  applicationDocuments: number; staffDocuments: number; aliasReferences: number; uniqueKnownKeys: number;
  inspected: number; missingAliases: number; unavailableAliases: number; encrypted: number; plaintext: number; backups: number; overwritten: number; verified: number;
  referenceVerification: "not-run" | "incomplete" | "verified";
  incidentClosure: "open";
};
export function parseMigrationOptions(args: string[]): MigrationOptions {
  let mode: MigrationOptions["mode"] = "dry-run";
  let explicitMode = false;
  let backupDir: string | undefined;
  let confirmed = false;
  let contentHashGuard = false;
  let readinessManifestPath: string | undefined;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (["--dry-run", "--verify", "--apply"].includes(arg)) {
      if (explicitMode) throw new Error("Invalid migration options.");
      mode = arg.slice(2) as MigrationOptions["mode"];
      explicitMode = true;
    } else if (arg === "--confirm-encrypt-in-place") {
      if (confirmed) throw new Error("Invalid migration options.");
      confirmed = true;
    } else if (arg === "--backup-dir") {
      if (backupDir || !args[i + 1] || args[i + 1].startsWith("--")) throw new Error("Invalid migration options.");
      backupDir = args[++i];
    } else if (arg === "--confirmed-immutable-keys-content-hash-guard") {
      if (contentHashGuard) throw new Error("Invalid migration options.");
      contentHashGuard = true;
    } else if (arg === "--readiness-manifest") {
      if (readinessManifestPath || !args[i + 1] || args[i + 1].startsWith("--")) throw new Error("Invalid migration options.");
      readinessManifestPath = args[++i];
    } else throw new Error("Invalid migration options.");
  }
  if (mode === "apply" && (!confirmed || !backupDir)) throw new Error("Apply requires confirmation and private recovery directory.");
  if (mode !== "apply" && (confirmed || backupDir)) throw new Error("Invalid migration options.");
  if (contentHashGuard && mode !== "apply") throw new Error("Invalid migration options.");
  if (backupDir && !path.isAbsolute(backupDir)) throw new Error("Recovery directory must be absolute.");
  if (readinessManifestPath && (!path.isAbsolute(readinessManifestPath) || mode === "dry-run")) throw new Error("Invalid readiness manifest options.");
  return { mode, backupDir, confirmed, ...(contentHashGuard ? { writeCondition: "content-hash" as const } : {}),
    ...(readinessManifestPath ? { readinessManifestPath } : {}) };
}
function digest(bytes: Buffer) { return createHash("sha256").update(bytes).digest("hex"); }
async function prepareDirectory(directory: string) {
  const repo = await realpath(fileURLToPath(new URL("..", import.meta.url)));
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const stat = await lstat(directory);
  const actual = await realpath(directory);
  if (stat.isSymbolicLink() || !stat.isDirectory() || actual !== path.resolve(directory) ||
      actual === repo || actual.startsWith(`${repo}${path.sep}`) ||
      (stat.mode & 0o077) !== 0 || stat.uid !== process.getuid?.())
    throw new Error("Unsafe recovery directory.");
  const lock = path.join(actual, ".migration.lock");
  // A stale lock is deliberately not auto-removed; operator must inspect interrupted execution first.
  await mkdir(lock, { mode: 0o700 });
  return { directory: actual, release: () => rmdir(lock) };
}
function recoveryName(key: string) {
  return createHmac("sha256", legacyDocumentKey("recovery-index")).update(key).digest("hex") + ".ul01";
}
async function readPrivateRecovery(filename: string) {
  const stat = await lstat(filename);
  if (!stat.isFile() || stat.isSymbolicLink() || (stat.mode & 0o077) !== 0 || stat.uid !== process.getuid?.())
    throw new Error("Unsafe recovery file.");
  const handle = await open(filename, constants.O_RDONLY | constants.O_NOFOLLOW);
  try { return await handle.readFile(); } finally { await handle.close(); }
}
async function saveRecovery(filename: string, envelope: Buffer, key: string, hash: string) {
  try {
    const handle = await open(filename, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o600);
    try { await handle.writeFile(envelope); await handle.sync(); } finally { await handle.close(); }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  const persisted = await readPrivateRecovery(filename);
  const restored = decryptLegacyDocument(persisted, key);
  try { if (digest(restored) !== hash) throw new Error("Recovery verification failed."); }
  finally { restored.fill(0); }
  // Persist the directory entry before overwriting any remote original.
  const directory = await open(path.dirname(filename), constants.O_RDONLY);
  try { await directory.sync(); } finally { await directory.close(); }
}
export type MigrationIO = {
  read: typeof readLegacyObjectSnapshot;
  overwrite: typeof overwriteLegacyObject;
};
const productionIO: MigrationIO = { read: readLegacyObjectSnapshot, overwrite: overwriteLegacyObject };
/** Injectable IO is used by offline tests only. Production entry point supplies the exact-key helpers. */
export async function runLegacyMigration(
  inventory: LegacyInventory, options: MigrationOptions,
  io: MigrationIO = productionIO,
): Promise<MigrationCounts> {
  const counts: MigrationCounts = {
    applicationDocuments: inventory.applicationDocuments, staffDocuments: inventory.staffDocuments,
    aliasReferences: inventory.aliasReferences, uniqueKnownKeys: inventory.objects.length,
    inspected: 0, missingAliases: 0, unavailableAliases: 0, encrypted: 0, plaintext: 0, backups: 0, overwritten: 0, verified: 0,
    referenceVerification: "not-run", incidentClosure: "open",
  };
  if (options.mode === "dry-run") return counts;
  // Never reach real storage or recovery before operator/provider readiness is established.
  // Custom IO exists for synthetic offline tests, not as an approved production adapter.
  if (io.read === readLegacyObjectSnapshot || io.overwrite === overwriteLegacyObject || options.readinessManifest)
    assertStorageMigrationReadiness(options.readinessManifest, inventory);
  legacyDocumentKey(); // Validate secret before document IO; existing enrollment key is never touched.
  if (options.mode === "apply" && (!options.confirmed || !options.backupDir)) throw new Error("Apply confirmation missing.");
  const recovery = options.mode === "apply" ? await prepareDirectory(options.backupDir!) : null;
  // In-memory metadata only. No plaintext retained across iterations and no raw keys written to disk/logs.
  const staged: Array<{ key: string; required: boolean; hash: string; encrypted: boolean; recoveryFile?: string }> = [];
  try {
    // Entire inventory must preflight successfully with a verified durable encrypted recovery copy
    // for every existing object BEFORE the first original is overwritten.
    for (const object of inventory.objects) {
      let snapshot: Awaited<ReturnType<MigrationIO["read"]>>;
      try { snapshot = await io.read(object.key, !object.required); }
      catch (error) {
        if (!object.required && error instanceof LegacyAliasUnavailableError) {
          counts.unavailableAliases++;
          continue;
        }
        throw error;
      }
      if (!snapshot) {
        if (object.required) throw new Error("Required object unavailable.");
        counts.missingAliases++; continue;
      }
      counts.inspected++;
      const encrypted = isLegacyEnvelope(snapshot.bytes);
      const plaintext = encrypted ? decryptLegacyDocument(snapshot.bytes, object.key) : snapshot.bytes;
      try {
        const hash = digest(plaintext);
        if (encrypted) { counts.encrypted++; counts.verified++; }
        else counts.plaintext++;
        if (options.mode === "verify") continue;
        if (!snapshot.etag || !/^"[A-Za-z0-9-]{1,160}"$/.test(snapshot.etag)) throw new Error("Conditional overwrite unavailable.");
        const envelope = encrypted ? snapshot.bytes : encryptLegacyDocument(plaintext, object.key);
        const roundTrip = decryptLegacyDocument(envelope, object.key);
        try { if (digest(roundTrip) !== hash) throw new Error("Encryption verification failed."); }
        finally { roundTrip.fill(0); }
        const recoveryFile = path.join(recovery!.directory, recoveryName(object.key));
        await saveRecovery(recoveryFile, envelope, object.key, hash);
        counts.backups++;
        staged.push({ ...object, hash, encrypted, recoveryFile });
      } finally { plaintext.fill(0); }
    }
    if (options.mode === "verify") {
      if (counts.plaintext) throw new Error("Unencrypted documents remain.");
      // 403 is inaccessible; a delivery 404 is NOT provider-authoritative absence.
      counts.referenceVerification = counts.missingAliases || counts.unavailableAliases ? "incomplete" : "verified";
      return counts;
    }
    // A provider readiness assertion cannot turn a newly unavailable alias into safe evidence.
    // Keep recovery, but do not begin real overwrites until this transport/inventory discrepancy is reviewed.
    if (options.readinessManifest && (counts.missingAliases || counts.unavailableAliases))
      throw new Error("Alias preflight unresolved; encrypted recovery retained and no overwrite started.");
    for (const object of staged) {
      const current = await io.read(object.key);
      if (!current) throw new Error("Object changed during migration.");
      const encrypted = isLegacyEnvelope(current.bytes);
      const plaintext = encrypted ? decryptLegacyDocument(current.bytes, object.key) : current.bytes;
      try {
        if (digest(plaintext) !== object.hash) throw new Error("Object changed during migration.");
        if (encrypted) continue; // Idempotent after interrupted runs, never double-encrypt.
        if (!current.etag) throw new Error("Conditional overwrite unavailable.");
        const envelope = await readPrivateRecovery(object.recoveryFile!);
        const recovered = decryptLegacyDocument(envelope, object.key);
        try { if (digest(recovered) !== object.hash) throw new Error("Recovery changed during migration."); }
        finally { recovered.fill(0); }
        // Default uses If-Match. The explicit immutable-key mode still requires a
        // verified encrypted recovery copy, fresh source hash and exact readback;
        // it has no atomic compare-and-swap and must never be used with mutable keys.
        await io.overwrite(object.key, envelope, options.writeCondition === "content-hash" ? null : current.etag);
        counts.overwritten++;
        const stored = await io.read(object.key);
        if (!stored || !stored.bytes.equals(envelope)) throw new Error("Overwrite verification failed; encrypted recovery retained.");
        const verified = decryptLegacyDocument(stored.bytes, object.key);
        try { if (digest(verified) !== object.hash) throw new Error("Overwrite verification failed; encrypted recovery retained."); }
        finally { verified.fill(0); }
        counts.verified++;
      } finally { plaintext.fill(0); }
    }
    counts.referenceVerification = counts.missingAliases || counts.unavailableAliases ? "incomplete" : "verified";
    return counts;
  } finally { if (recovery) await recovery.release(); }
}
async function main() {
  const options = parseMigrationOptions(process.argv.slice(2));
  if (options.mode !== "dry-run") {
    if (!options.readinessManifestPath) throw new Error("Provider readiness manifest required before database or document access.");
    options.readinessManifest = await readStorageManifest(options.readinessManifestPath);
    assertStorageMigrationReadiness(options.readinessManifest);
  }
  // Database connection is created only by an explicit CLI execution, never by tests/import.
  const [{ default: mysql }, { drizzle }, { applications, staffApplications }] = await Promise.all([
    import("mysql2/promise"), import("drizzle-orm/mysql2"), import("../drizzle/schema"),
  ]);
  if (!process.env.DATABASE_URL) throw new Error("Database configuration unavailable.");
  const pool = mysql.createPool(process.env.DATABASE_URL);
  try {
    const db = drizzle(pool);
    const applicationRows = await db.select({ returningDocumentKeys: applications.returningDocumentKeys }).from(applications);
    const staffRows = await db.select({ cvKey: staffApplications.cvKey, cvUrl: staffApplications.cvUrl }).from(staffApplications);
    const inventory = inventoryLegacyDocuments(applicationRows, staffRows);
    console.log(JSON.stringify({ mode: options.mode, phase: "inventory", applicationDocuments: inventory.applicationDocuments,
      staffDocuments: inventory.staffDocuments, aliasReferences: inventory.aliasReferences, uniqueKnownKeys: inventory.objects.length }));
    const counts = await runLegacyMigration(inventory, options);
    console.log(JSON.stringify({ mode: options.mode, phase: options.mode === "dry-run" ? "metadata-only" :
      counts.referenceVerification === "incomplete" ? "incomplete" : "reference-scan-finished", ...counts }));
    // Even a verified DB-reference scan never closes provider inventory, access controls, or the incident.
    if (counts.referenceVerification === "incomplete") process.exitCode = 2;
  } finally { await pool.end(); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(() => {
    // No original errors/stacks/URLs, DB rows, names, filenames, keys or file bytes in terminal logs.
    console.error(JSON.stringify({ phase: "failed", message: "Migration stopped. No files deleted. Retain recovery directory and resolve configuration, metadata, or verification failure before retrying." }));
    process.exitCode = 1;
  });
}
