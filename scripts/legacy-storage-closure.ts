#!/usr/bin/env -S npx tsx
/** Offline evidence consistency checks only. No DB, storage, network, or document access. */
import { constants } from "node:fs";
import { open } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

export const STORAGE_SCOPE = "uoia-historical-legacy-documents" as const;
// Historical audit minima, not a live inventory. Never silently drop the seven unresolved aliases.
export const HISTORICAL_REQUIRED_KEYS = 7;
export const HISTORICAL_ALIAS_KEYS = 7;
export const INVENTORY_GROUPS = ["requiredReferences", "aliases", "versions", "orphans", "alternateCapabilities"] as const;
export const MIGRATION_CHECKS = [
  "scopedContainment", "evidencePreservation", "encryptedRecoveryCustody",
  "providerAuthoritativeInventory", "logicalPhysicalVersionMapping", "authoritativeOriginRead",
  "originProtection", "capabilityProtection", "supportedWriteAndReadback", "migrationAuthorization",
] as const;
export const CLOSURE_CHECKS = [
  "migrationIntegrity", "finalScopedInvalidation", "boundedUnauthorizedDenial",
  "authorizedRoleAndByteIntegrity", "recoveryRetention", "incidentFollowThrough", "ownerSignoff",
] as const;
export const ALL_CHECKS = [...MIGRATION_CHECKS, ...CLOSURE_CHECKS] as const;

const count = z.number().int().min(0).max(10_000_000);
// Only opaque local evidence IDs, not URLs, keys, names, emails, or free-form notes.
const evidenceRef = z.string().regex(/^EVIDENCE_[A-Z0-9_-]{1,48}$/);
const timestamp = z.string().datetime({ offset: false });
const checkSchema = z.object({
  status: z.enum(["open", "confirmed"]),
  evidenceRef: evidenceRef.nullable(),
  confirmedAt: timestamp.nullable(),
}).strict().superRefine((check, ctx) => {
  if (check.status === "confirmed" && (!check.evidenceRef || !check.confirmedAt))
    ctx.addIssue({ code: "custom", message: "Confirmed checks require evidence and UTC time." });
  if (check.status === "open" && (check.evidenceRef !== null || check.confirmedAt !== null))
    ctx.addIssue({ code: "custom", message: "Open checks cannot imply confirmed evidence." });
});
const groupSchema = z.object({
  discovered: count,
  protected: count,
  authoritativelyAbsent: count,
  inaccessible: count,
  privateUnverified: count,
  publicCiphertext: count,
  publicPlaintext: count,
  unresolved: count,
}).strict().superRefine((group, ctx) => {
  const classified = group.protected + group.authoritativelyAbsent + group.inaccessible +
    group.privateUnverified + group.publicCiphertext + group.publicPlaintext + group.unresolved;
  if (classified !== group.discovered)
    ctx.addIssue({ code: "custom", message: "Every discovered exposure path must have exactly one classification." });
});
export const legacyStorageManifestSchema = z.object({
  schemaVersion: z.literal(1),
  scope: z.literal(STORAGE_SCOPE),
  generatedAt: timestamp,
  databaseInventory: z.object({ requiredKeys: count, aliasKeys: count }).strict(),
  inventory: z.object({
    requiredReferences: groupSchema, aliases: groupSchema, versions: groupSchema,
    orphans: groupSchema, alternateCapabilities: groupSchema,
  }).strict(),
  checks: z.object(Object.fromEntries(ALL_CHECKS.map(name => [name, checkSchema])) as Record<typeof ALL_CHECKS[number], typeof checkSchema>).strict(),
}).strict();
export type LegacyStorageManifest = z.infer<typeof legacyStorageManifestSchema>;
export type StorageClosureEvaluation = {
  schemaVersion: 1;
  scope: typeof STORAGE_SCOPE;
  evidenceBasis: "operator-attested-consistency-only";
  status: "open" | "migration-ready" | "closure-evidence-complete";
  migrationReady: boolean;
  closureReady: boolean;
  migrationBlockers: string[];
  closureBlockers: string[];
};

export function createOpenStorageManifest(): LegacyStorageManifest {
  const group = (discovered: number) => ({ discovered, protected: 0, authoritativelyAbsent: 0,
    inaccessible: 0, privateUnverified: 0, publicCiphertext: 0, publicPlaintext: 0, unresolved: discovered });
  return legacyStorageManifestSchema.parse({
    schemaVersion: 1, scope: STORAGE_SCOPE, generatedAt: new Date().toISOString(),
    databaseInventory: { requiredKeys: HISTORICAL_REQUIRED_KEYS, aliasKeys: HISTORICAL_ALIAS_KEYS },
    inventory: { requiredReferences: group(HISTORICAL_REQUIRED_KEYS), aliases: group(HISTORICAL_ALIAS_KEYS),
      versions: group(0), orphans: group(0), alternateCapabilities: group(0) },
    checks: Object.fromEntries(ALL_CHECKS.map(name => [name, { status: "open", evidenceRef: null, confirmedAt: null }])),
  });
}

/** Validates assertions, NOT the underlying restricted evidence or provider's actual controls. */
export function evaluateStorageClosure(input: unknown): StorageClosureEvaluation {
  const manifest = legacyStorageManifestSchema.parse(input);
  const migrationBlockers: string[] = [];
  const closureBlockers: string[] = [];
  const confirmed = (name: typeof ALL_CHECKS[number]) => manifest.checks[name].status === "confirmed";
  for (const name of MIGRATION_CHECKS) if (!confirmed(name)) migrationBlockers.push(`check:${name}`);
  if (manifest.databaseInventory.requiredKeys < HISTORICAL_REQUIRED_KEYS || manifest.databaseInventory.aliasKeys < HISTORICAL_ALIAS_KEYS)
    migrationBlockers.push("inventory:historical-baseline-not-reconciled");
  if (manifest.inventory.requiredReferences.discovered < manifest.databaseInventory.requiredKeys ||
      manifest.inventory.aliases.discovered < manifest.databaseInventory.aliasKeys)
    migrationBlockers.push("inventory:database-coverage-incomplete");
  for (const name of INVENTORY_GROUPS) {
    const group = manifest.inventory[name];
    // A delivery 403/404 is not authoritative absence. A private configuration alone is not a denial test.
    if (group.inaccessible || group.privateUnverified || group.publicCiphertext || group.publicPlaintext || group.unresolved)
      migrationBlockers.push(`inventory:${name}:unresolved-or-unprotected`);
    if (name === "requiredReferences" && group.authoritativelyAbsent)
      migrationBlockers.push("inventory:required-reference-absent");
  }
  for (const name of CLOSURE_CHECKS) if (!confirmed(name)) closureBlockers.push(`check:${name}`);
  const time = (name: typeof ALL_CHECKS[number]) => Date.parse(manifest.checks[name].confirmedAt!);
  const requireOrder = (later: typeof ALL_CHECKS[number], earlier: readonly (typeof ALL_CHECKS[number])[], blockers: string[]) => {
    if (!confirmed(later)) return;
    if (earlier.some(name => !confirmed(name) || time(later) <= time(name))) blockers.push(`order:${later}`);
  };
  requireOrder("authoritativeOriginRead", ["scopedContainment", "evidencePreservation", "encryptedRecoveryCustody",
    "providerAuthoritativeInventory", "logicalPhysicalVersionMapping"], migrationBlockers);
  requireOrder("originProtection", ["authoritativeOriginRead"], migrationBlockers);
  requireOrder("capabilityProtection", ["authoritativeOriginRead"], migrationBlockers);
  requireOrder("supportedWriteAndReadback", ["originProtection", "capabilityProtection"], migrationBlockers);
  requireOrder("migrationAuthorization", MIGRATION_CHECKS.filter(name => name !== "migrationAuthorization"), migrationBlockers);
  requireOrder("migrationIntegrity", MIGRATION_CHECKS, closureBlockers);
  // Purging before protected origin/capabilities and migration can refill public plaintext.
  requireOrder("finalScopedInvalidation", [...MIGRATION_CHECKS, "migrationIntegrity"], closureBlockers);
  requireOrder("boundedUnauthorizedDenial", ["finalScopedInvalidation"], closureBlockers);
  requireOrder("authorizedRoleAndByteIntegrity", ["finalScopedInvalidation"], closureBlockers);
  requireOrder("ownerSignoff", [...MIGRATION_CHECKS, ...CLOSURE_CHECKS.filter(name => name !== "ownerSignoff")], closureBlockers);
  for (const name of ALL_CHECKS) {
    if (confirmed(name) && time(name) > Date.parse(manifest.generatedAt)) {
      (MIGRATION_CHECKS.includes(name as typeof MIGRATION_CHECKS[number]) ? migrationBlockers : closureBlockers).push(`time:${name}:after-manifest`);
    }
  }
  const migrationReady = migrationBlockers.length === 0;
  const closureReady = migrationReady && closureBlockers.length === 0;
  return { schemaVersion: 1, scope: STORAGE_SCOPE, evidenceBasis: "operator-attested-consistency-only",
    status: closureReady ? "closure-evidence-complete" : migrationReady ? "migration-ready" : "open",
    migrationReady, closureReady, migrationBlockers, closureBlockers };
}

export function assertStorageMigrationReadiness(input: unknown, actualInventory?: { objects: Array<{ required: boolean }> }): asserts input is LegacyStorageManifest {
  if (!evaluateStorageClosure(input).migrationReady) throw new Error("Storage provider prerequisites remain open.");
  const manifest = legacyStorageManifestSchema.parse(input);
  if (actualInventory) {
    const requiredKeys = actualInventory.objects.filter(object => object.required).length;
    const aliasKeys = actualInventory.objects.length - requiredKeys;
    if (requiredKeys !== manifest.databaseInventory.requiredKeys || aliasKeys !== manifest.databaseInventory.aliasKeys)
      throw new Error("Storage readiness inventory no longer matches database metadata.");
  }
}

/** Reads only an explicitly selected sanitized manifest, bounded to 64 KiB; never follows a symlink. */
export async function readStorageManifest(filename: string): Promise<LegacyStorageManifest> {
  if (!path.isAbsolute(filename)) throw new Error("Manifest path must be absolute.");
  const handle = await open(filename, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > 65_536) throw new Error("Invalid storage manifest.");
    const bytes = Buffer.alloc(65_537);
    let size = 0;
    while (size < bytes.length) {
      const { bytesRead } = await handle.read(bytes, size, bytes.length - size, null);
      if (!bytesRead) break;
      size += bytesRead;
    }
    if (size > 65_536) throw new Error("Invalid storage manifest.");
    return legacyStorageManifestSchema.parse(JSON.parse(bytes.subarray(0, size).toString("utf8")));
  } finally { await handle.close(); }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--template") {
    console.log(JSON.stringify(createOpenStorageManifest(), null, 2));
    return;
  }
  if (args.length !== 2 || args[0] !== "--check") throw new Error("Invalid options.");
  const result = evaluateStorageClosure(await readStorageManifest(args[1]));
  console.log(JSON.stringify(result));
  if (!result.closureReady) process.exitCode = 2;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(() => {
    // No untrusted parse errors, paths, evidence IDs, or input content in output.
    console.error(JSON.stringify({ scope: STORAGE_SCOPE, status: "open", message: "Invalid or unavailable sanitized evidence manifest." }));
    process.exitCode = 1;
  });
}
