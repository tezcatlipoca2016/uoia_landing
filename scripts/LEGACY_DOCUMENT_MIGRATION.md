# Legacy document encryption: operator runbook

## Release status — 2026-12-07 UTC

Application protections are implemented and tested, but the existing-document migration is **not complete**. Do not describe all older documents as secured or the release as a security certification.

The metadata inventory contains three application documents and four staff CVs, seven actual keys, plus seven unsuffixed stub aliases (14 known references). All seven actual files were readable. All seven stubs returned 403, which does not prove absence. Seven encrypted recovery copies were created and decrypt/hash-verified in an operator-private directory outside the repository. No original document was deleted, no plaintext recovery file was written, and no DB reference was changed.

The provider returned 412 for strict `If-Match` with the strong download ETag and 501 for an attempted wildcard existence condition. An explicitly selected immutable-key/content-hash attempt then received PUT 200 for the first actual key, but immediate readback still returned the old plaintext from a CloudFront cache hit. The migration stopped on that verification failure; later objects were not advanced by ignoring it. A subsequent read-only verification also failed. A successful PUT alone is not proof of public URL protection. The download capability uses a signed CloudFront URL; it must not be altered to bypass caching.

**Required next action:** the authorized storage provider/operator must confirm the origin object and key mapping, invalidate cached plaintext for the affected private prefix/known keys, and confirm exact old public URLs no longer return readable documents. Then rerun apply and verify with the same recovery directory and secret. Resolve inaccessible aliases, abandoned uploads and version-specific access through a provider-side inventory/access-control review. Never restore publicly readable plaintext as a workaround.

## Scope and deployment order

Publish the retired raw uploader, hardened live staff guard, authenticated downloads, updated admin links, and rejection of new caller-supplied legacy references. The existing `registerReturningDocUpload(app)` bootstrap now registers both the retired endpoint and authenticated downloads. No new DB columns or metadata rewrites are required for this document migration. The separate additive staff-session schema migration is part of the overall security release.

The managed production `/manus-storage` gateway can bypass Express. Prefix blocking in `storageProxy.ts` is defense in depth, not protection for existing plaintext. Protection requires replacing the bytes at the **same actual keys** and verifying public delivery. The script cannot retract downloaded files, clear CDN/browser caches or revoke storage-version-specific URLs. Do not claim historical copies were erased.

The legacy namespace is `returning-docs/`, shared by old family uploads and staff CVs. `enrollment-encrypted/` and `staff-email-attachments/` are denied by the app proxy but are not migrated here. Existing enrollment `UE01` encryption/key derivation is unchanged. Public CMS images/material assets are not blocked.

## Inventory contract

The script selects only `applications.returningDocumentKeys` and `staff_applications.cvKey,cvUrl`, including archived/deleted references for remediation. It prints counts and phase labels only, never private rows, names, emails, filenames, keys, signed URLs, hashes, bytes, credentials or exception stacks.

The retired uploader returned an unsuffixed key while `storagePut` appended `_<8 lowercase hex>` to the actual URL key. Resolution accepts only canonical flat ASCII keys and this exact suffix relationship. Actual URL keys are required; stub keys are optional aliases. Readable aliases are encrypted too. A 404 counts as missing; a 403 counts separately as `unavailableAliases`, never absent or secured. Required-object failures stop execution. Malformed, external or ambiguous references fail closed; no arbitrary URL is fetched.

This is metadata inventory, not bucket listing. Abandoned uploads without DB references require a provider-side inventory or effective private-prefix access control.

## Runtime and commands

Use the authorized runtime environment with `DATABASE_URL`, the existing `JWT_SECRET` (at least 16 UTF-8 bytes), `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY`. Never rotate `JWT_SECRET` for this migration: existing enrollment ciphertext depends on it too. The script does not itself load `.env`; the explicit loader below uses the existing authorized local configuration without printing it. Omit the loader where secrets are already injected. Do not print, commit or export secret values into logs.

Default execution reads DB metadata only and does not fetch file bytes:

```bash
cd /home/ubuntu/uoia_landing
pnpm exec tsx --import dotenv/config scripts/encrypt-legacy-documents.ts --dry-run
```

Read-only verification fetches the inventory, decrypt-verifies `UL01` envelopes, and exits nonzero if plaintext remains:

```bash
pnpm exec tsx --import dotenv/config scripts/encrypt-legacy-documents.ts --verify
```

Standard apply requires an existing-secret, operator-owned 0700 recovery directory outside the repository. Recovery files are encrypted, 0600, and HMAC-named, never named with PII or raw keys:

```bash
install -d -m 700 /home/ubuntu/private-legacy-recovery
pnpm exec tsx --import dotenv/config scripts/encrypt-legacy-documents.ts \
  --apply --confirm-encrypt-in-place \
  --backup-dir /home/ubuntu/private-legacy-recovery
```

Standard writes use a strong GET ETag in `If-Match`. GET requests identity encoding to avoid compression-weakened validators. Conditional-write failure never silently falls back.

If the provider cannot honor matching validators, an authorized operator may explicitly select the following mode **only after confirming these keys are immutable and all legacy writers are quiesced**. It retains complete durable encrypted recovery, a fresh pre-write content hash, exact ciphertext readback and decrypted-content verification, but has no atomic compare-and-swap and therefore a residual race window. Never use this mode on mutable or shared-writer keys. It does not solve stale CDN delivery:

```bash
pnpm exec tsx --import dotenv/config scripts/encrypt-legacy-documents.ts \
  --apply --confirm-encrypt-in-place \
  --backup-dir /home/ubuntu/private-legacy-recovery \
  --confirmed-immutable-keys-content-hash-guard
pnpm exec tsx --import dotenv/config scripts/encrypt-legacy-documents.ts --verify
```

## Recovery, verification and idempotency

Before its first write, apply preflights the complete readable inventory and verifies encrypted, fsync'd recovery copies. AES-256-GCM derives a purpose-separated 32-byte key through HKDF-SHA256 with salt `UOIA-legacy-documents-v1`, info `files`, fresh 96-bit nonces, 128-bit tags and exact-key AAD. The opaque envelope is versioned `UL01`; enrollment purposes/format are not reused.

Every source is reread and hash-compared before writing. Exact-key PUT uses octet-stream/no-store; suffix-adding `storagePut` is never used. Readback must byte-match the envelope and decrypt to the original hash. Existing valid ciphertext is verified/skipped, not double-encrypted. Signed read URLs are left intact; only unsigned read URLs receive a fresh cache query. All remote reads/writes are bounded and timeout-protected.

Reuse the same secret and recovery directory on retries. Conflicting/corrupt recovery fails closed. The directory lock prevents concurrent runs sharing it. After an abrupt death, inspect provider/prior execution state before removing only the empty `.migration.lock` directory; never remove recovery files to bypass validation. Neither sources nor recovery copies are deleted.

Recovery filenames are `HMAC-SHA256(legacyDocumentKey("recovery-index"), canonicalKey).hex + ".ul01"`. Under a separately reviewed action, map known DB metadata through `resolveLegacyReference`, locate its recovery file, decrypt-verify it, and restore **ciphertext only** to the exact key. No plaintext-dump CLI or caller-key download route exists. Keep recovery and the existing secret backed up privately through authorized systems; the sandbox is not a guaranteed permanent backup. Do not publish, upload as a public asset, or commit recovery files.

## Authenticated integration

`GET /api/legacy-documents/applications/:id/:index` requires current active admin/admissions, a non-deleted application and that row's indexed reference. `GET /api/legacy-documents/staff-applications/:id/cv` requires current active admin and that row's reference. Both recheck current access/resource membership after fetch, decrypt only `UL01`, and never redirect or accept caller-selected keys. Plaintext/unmigrated/corrupt objects fail closed; the unresolved migration can temporarily make these older admin download links unavailable.

Responses are no-store, no-sniff, same-origin, CSP sandboxed, frame-denied, octet-stream attachments with a generic name and canonical safe extension. The old public uploader returns 410 before multipart parsing. Apply preserves public fields/returning tuition, requires explicit family names and directs document uploads to the existing email-verified `/enrollment` workflow in native English/Spanish. Job applications still submit without the formerly optional unsafe CV upload.
