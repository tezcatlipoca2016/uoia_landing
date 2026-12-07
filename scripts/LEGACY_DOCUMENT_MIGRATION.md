# Legacy document storage: gated operator runbook

## Status and authority — 2026-12-07 UTC

**Incident OPEN. Repository prerequisites are not live containment or closure.** This runbook and the offline tests do not read current storage, database records, recovery files, or documents. Historical observations below are attributed to the completed audit, not reverified. No provider request has been submitted.

The audit records seven actual historical references (three application documents and four staff CVs), seven unresolved stub aliases returning 403, and seven previously decrypt/hash-verified encrypted recovery copies outside the repository. It records a strict `If-Match` 412, attempted wildcard-condition 501, then an explicitly selected immutable-key/content-hash PUT 200 for the first object, followed by signed CloudFront plaintext readback with a cache hit. Migration stopped. This does **not** establish the current origin state, that the PUT reached the intended version, that seven objects migrated, or that cache staleness is the only cause.

**No operational migration, verify, DB inventory, provider control, recovery inspection, secret rotation, or live closure pass is authorized by implementing this source change.** The accountable owner/provider must approve and establish the prerequisites below. Do not execute commands merely because they appear here.

## Required order and accountable evidence

1. **Scoped containment.** Owner approves a tenant/private-document scope and incident lead. Provider confirms supported denial of anonymous private-document delivery across managed gateway, CDN, origin and alternate capabilities while preserving authorized backend reads and public CMS/image delivery. Keep unsafe uploads retired. Do not use a global storage shutdown, DNS workaround, or plaintext fallback.
2. **Evidence and incident assessment.** Retain available gateway/CDN/origin access, capability issuance, object/version/write logs and UTC execution history before expiry. Record unavailable evidence. Escalate privately to qualified security/privacy counsel for scope and legal duties; seven exposed files are not proof of unauthorized third-party access. Containment must not wait for legal classification.
3. **Recovery and secret custody.** Preserve previously verified encrypted recovery, durable restricted backup, ownership/retention and restore evidence. Do not open or remove existing recovery during source-only work. The existing `JWT_SECRET` derives both legacy and enrollment encryption material; blind rotation can strand documents as well as affect sessions. Never delete recovery or a stale lock to force progress.
4. **Full inventory and mapping.** Reconcile DB references (including archived/deleted rows), all seven aliases, abandoned/unreferenced uploads, versions, replicas, viewer rewrites, direct-origin paths and alternative/old capabilities. Provider supplies authoritative namespace/version inventory and evidence of completeness; zero counts in a JSON file are not proof. Provider confirms logical-to-physical/version mapping, exact read/write targets, and the prior first PUT's effect. A delivery 403/404 cannot establish physical absence. Unresolved paths block readiness and closure.
5. **Verified authoritative origin and capability protection.** Provider establishes an authenticated authoritative read independent of stale delivery and documents supported concurrency/write/readback semantics. Confirm origin privacy and effective viewer/capability denial, issuance restrictions, existing capability lifetime/revocation/version reach, and backend-only use after app authorization. At-rest encryption alone does not deny public access. Opaque public ciphertext is an interim confidentiality improvement, **not** private-access closure. Do not rotate shared provider signing keys or alter signed URLs.
6. **Migration under confirmed support and separate execution approval.** Only after steps 1–5, known recovery and secret custody, use the confirmed exact target, fresh source hash, supported preconditions, durable encrypted recovery, exact ciphertext readback, authenticated decrypt and original-byte hash. Stop on any 412/501, mismatch, changed source, unavailable required reference, corrupt envelope or recovery failure. Never ignore a stale/misdirected readback or silently fall back to unconditional writes. A separately approved immutable/quiesced content-hash mode retains a race window and is not a cache repair.
7. **Final scoped invalidation, after protected origin/capabilities and migration integrity.** Provider confirms the actual affected private viewer/rewritten paths, aliases and applicable query/cache variants; submits only a tenant/private-namespace-scoped invalidation; confirms completion and applicable private-cache policy. No distribution-wide global wildcard. Earlier emergency purges do not replace this final ordered purge. An unprotected plaintext origin can refill an invalidated cache.
8. **Bounded denial and authorized integrity checks.** Under a separate approved budget/scope, test historical unsigned and formerly signed links, gateway/direct-origin aliases and applicable versions. Final target is unauthorized denial everywhere, not public ciphertext, an application 404, or PUT success. Separately prove authorized backend read → authenticated decrypt → expected byte hash using synthetic role fixtures and authorized integrity evidence. Do not expose bytes/identifiers in reports. Never probe real identities or issue capabilities to browsers.
9. **Closure with accountable signoff.** Require complete provider inventory/mapping, protected or authoritatively absent paths, ordered final invalidation, denial evidence, authorized role/integrity evidence, recovery/retention and incident follow-through, then owner signoff. Unknowns stay open. Neither CDN purge nor this script recalls downloaded documents, browser caches or corporate-proxy copies. No historical erasure or security/legal certification claim is warranted.

The managed production `/manus-storage` gateway can bypass Express. `storageProxy.ts` prefix blocking is defense in depth only. **Express cannot repair this managed bypass.** A verified private origin plus effective gateway/CDN viewer authorization is provider work. Replacing bytes at current keys may reduce plaintext exposure but cannot by itself close historical capabilities, aliases, or old versions. If the managed platform cannot support the necessary controls, a private-store adapter and retirement of old delivery routes need a separately reviewed provider/owner design; copying or renaming does not revoke old locations. No S3 console control, OAC architecture, bucket name or provider API is assumed.

## Safe offline evidence manifest

`scripts/legacy-storage-closure.ts` is an offline, strict-schema consistency checker. It has **no DB, storage or network operations**. It reads only an explicit, bounded (64 KiB), regular, non-symlink JSON manifest. It rejects unknown fields and free-form evidence values. Use opaque `EVIDENCE_*` IDs pointing into a restricted evidence register maintained separately; never insert raw keys, signed URLs, filenames, people, secrets, hashes or document bytes. The manifest is not an authority signature or a replacement for the referenced evidence. Anyone can write an assertion; the owner/provider must validate it.

Offline-only examples (no dotenv/secrets needed):

```bash
cd /home/ubuntu/uoia_landing
pnpm exec tsx scripts/legacy-storage-closure.ts --template > /tmp/uoia-storage-open.json
pnpm exec tsx scripts/legacy-storage-closure.ts --check /tmp/uoia-storage-open.json
# Template deliberately remains OPEN; --check exits 2, not success.
```

The historical minima are seven unique required references and seven unique aliases. If later reconciliation proposes reducing these counts, document the authoritative reason and review the helper's baseline deliberately; never drop inconvenient aliases to turn a gate green. Count each exposure path once within each group (`requiredReferences`, `aliases`, `versions`, `orphans`, `alternateCapabilities`):

| Classification | Meaning | Readiness/closure |
| --- | --- | --- |
| `protected` | Provider-mapped path under evidenced effective private origin/viewer controls; later bounded denial and positive integrity evidence are still required | May proceed when all other gates pass |
| `authoritativelyAbsent` | Provider inventory/mapping proves the alias/version/orphan/capability does not exist; not inferred from a delivery response | Acceptable for non-required paths only |
| `inaccessible` | Could not establish state, e.g. 403 or non-authoritative 404 | Blocks |
| `privateUnverified` | Configured/reported private without authoritative protection evidence | Blocks |
| `publicCiphertext` | Public delivery of opaque authenticated ciphertext | Interim only; blocks |
| `publicPlaintext` | Public readable original bytes | Blocks |
| `unresolved` | Not mapped, inventoried or otherwise classified | Blocks |

Discovery categories beyond DB may be zero **only with** a confirmed `providerAuthoritativeInventory` check covering those categories and restricted completeness evidence. Counts must sum exactly; required references cannot be classified absent. Every confirmed check requires an opaque evidence ID and UTC time. Authorization follows the prerequisites; migration integrity follows authorization; final scoped invalidation follows protected origin/capabilities and migration integrity; denial and authorized integrity follow invalidation; owner signoff follows all checks. Confirmations later than manifest generation are rejected.

Checker output separates `migrationReady` from `closureReady`. `closure-evidence-complete` means the **operator-attested evidence is internally consistent**, not that a provider was contacted or live security was measured. Exit 0 means evidence consistency only; 2 means open/incomplete; 1 means invalid/unavailable input. The default template contains no confirmed checks.

## Migration source scope and commands — separately authorized operators only

The migration selects only `applications.returningDocumentKeys` and `staff_applications.cvKey,cvUrl`, with no active-only filter, and changes no DB references. This is **not a bucket listing**. It does not inventory orphan uploads, historical versions or alternate capabilities. Malformed, external or ambiguous references fail closed. It accepts canonical flat ASCII keys and exactly the retired suffix relationship; no arbitrary URL is fetched.

The legacy namespace is `returning-docs/`. `enrollment-encrypted/` and `staff-email-attachments/` are not migrated. Public CMS/image delivery and existing `UE01` enrollment cryptography remain unchanged. No SQL migration is required for this area.

Logs contain counts and fixed phase/status messages only, never rows, names, emails, filenames, keys, signed URLs, hashes, bytes, credentials or exception stacks. **Neither `--verify` nor `--apply` ever reports incident closure.** A successful reference scan is narrower than provider inventory/privacy closure.

The default `--dry-run` is metadata-only but **does connect to the configured DB**, so it is not an offline demonstration and still needs explicit operator approval. It does not read documents or write objects:

```bash
# OPERATOR ONLY, separately authorized DB metadata access:
pnpm exec tsx --import dotenv/config scripts/encrypt-legacy-documents.ts --dry-run
```

Real `--verify`/`--apply` now require an absolute `--readiness-manifest`. The CLI validates provider prerequisites before opening the DB; after metadata inventory it requires exact manifest/DB required-key and alias-key counts before any document read or recovery access. The existing production transport is **not an independent origin adapter**: provider must confirm that its present presigned read/write routes now provide the authoritative target and supported readback after remediation. If that is not true, remain blocked and review a provider-supported adapter; a checked box must not paper over the transport mismatch. Custom injected IO is for offline synthetic tests only and is not an approved provider adapter.

Use the authorized runtime with existing `DATABASE_URL`, `JWT_SECRET` (at least 16 UTF-8 bytes), `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY`. The script does not itself load `.env`; omit `--import dotenv/config` when secrets are already injected. Never print, copy into commands, commit or rotate secret values. Use the **existing** approved encrypted recovery location; do not create a second location to bypass recovery conflicts. The following environment variables denote paths, not secrets; they must already be set by the authorized operator. No actual recovery path is provided here.

```bash
# OPERATOR ONLY, after readiness evidence and separate execution approval:
: "${STORAGE_READINESS_MANIFEST:?absolute sanitized readiness manifest required}"
: "${LEGACY_RECOVERY_DIR:?existing approved private recovery directory required}"
pnpm exec tsx --import dotenv/config scripts/encrypt-legacy-documents.ts \
  --apply --confirm-encrypt-in-place \
  --readiness-manifest "$STORAGE_READINESS_MANIFEST" \
  --backup-dir "$LEGACY_RECOVERY_DIR"

# OPERATOR ONLY, authorized document-byte read/decrypt (not offline and not incident closure):
pnpm exec tsx --import dotenv/config scripts/encrypt-legacy-documents.ts \
  --verify --readiness-manifest "$STORAGE_READINESS_MANIFEST"
```

`referenceVerification` is `not-run`, `incomplete`, or `verified`; `incidentClosure` is always `open`. An optional alias 403 increments `unavailableAliases`; a delivery 404 increments `missingAliases` for backward-compatible counters but is **not authoritative absence**. Either makes verify incomplete and the CLI exit 2, with no `complete`/success phase. A real approved apply instead stops after preflight, **before the first overwrite**, if either alias condition contradicts the readiness assertion; encrypted recovery is retained and the generic failure exits 1. Required-object failures stop. A provider-authoritatively absent alias can be reconciled in the closure manifest but a later unavailable delivery still leaves the script's narrower reference scan incomplete and blocks real apply; the script deliberately cannot overrule provider evidence or claim that alias is protected. Resolve the transport/inventory discrepancy with the provider and review any adapter change separately. Readable aliases are migrated too.

Standard writes retain a strong GET ETag in `If-Match`, identity read encoding and no silent conditional fallback. If provider-supported preconditions remain unavailable, an operator may **separately** approve the `--confirmed-immutable-keys-content-hash-guard` option only with all writers quiesced, confirmed immutable keys and an acknowledged non-atomic race window. Add it to the approved apply command above, never to verify or dry-run. It does not solve caching or mapping. A 412/501 or mismatch means stop and escalate, not retry variants blindly.

## Byte integrity, recovery and idempotency

Before the first overwrite, every readable inventoried object is preflighted with a verified durable encrypted recovery copy. AES-256-GCM uses purpose-separated HKDF-SHA256 from the existing secret, salt `UOIA-legacy-documents-v1`, info `files`, fresh 96-bit nonces, 128-bit tags and exact logical-key AAD. The envelope is `UL01`; enrollment derivation/format are not reused. Recovery uses an operator-owned 0700 directory outside the repository, 0600 regular non-symlink files, exclusive creation and file/directory fsync. Filenames are HMAC-derived with purpose `recovery-index`, not raw keys/PII.

Every source is reread and original-byte hash-compared before writing. Exact-key PUT uses octet-stream/private-no-store; suffix-adding `storagePut` is not used. Readback must exactly match ciphertext and decrypt to the expected original-byte hash. Valid envelopes are authenticated and skipped rather than double-encrypted; corrupt or wrong-key envelopes stop. Signed URLs are never modified. The existing unsigned-read freshness query is not evidence of origin privacy, cache invalidation or capability revocation. Remote I/O remains bounded/timeout-protected.

Reuse the same secret and recovery directory on retries. Conflicting/corrupt recovery fails closed. A directory lock prevents concurrent runs sharing it; after an abrupt stop, an authorized operator must reconcile execution/provider state before considering only an empty stale lock. Neither source objects nor recovery are deleted by this script. Keep encrypted recovery and key custody in durable authorized systems; the sandbox alone is not a backup policy. Any approved restore must decrypt/hash-verify privately then restore **ciphertext only** to the confirmed exact target. No plaintext-dump command is provided.

## Versioned-key design prerequisite — no rotation implemented

A later reviewed design can separate session signing from storage encryption and introduce a new envelope version containing a bounded key ID, authenticated with purpose and logical-key AAD. Maintain an explicit allowlisted keyring: one active encrypt key, older decrypt-only keys, no network lookup driven by arbitrary envelope IDs, and fail-closed unknown IDs. Keep existing `UL01` and enrollment `UE01` decrypt compatibility using the current derivation until inventory, backup/restore tests and dependent-ciphertext migration prove retirement safe. Recovery-index derivation and recovery-file lookup need a compatible versioned plan too. Record key custody, compromise response, rollback, staged reader-first deployment and retirement evidence. **This document neither rotates keys nor migrates envelopes**, and no key is invented/stored here. Suspected compromise requires urgent engineered response with the owner/provider, not blind retention or rotation.

## Authenticated application integration to preserve

Application downloads require any current active admissions/admin and a non-deleted application's indexed reference; staff CV downloads require current active admin. Both recheck live account/resource membership after network I/O and return authenticated decrypted bytes only, never plaintext fallback or storage redirects. Preserve both designated administrators (including Buba and Elizabeth), broad applicant access for **all** active admissions/admin staff, anonymous/teacher/cross-family/expired/disabled/tampered/deleted denial and safe no-store attachment headers. Synthetic tests do not prove old public delivery is contained.

Do not force returning families to reapply while reconciliation is pending. Keep received/pending, verified, and replacement-needed states truthful. Preserve native EN/Mexican Spanish, existing field values, current public campuses, withdrawn Gap Year, click-to-reveal fees, public media, three-school-code scope, deferred live Stripe, bulk parent templates/attachments/history and school inbox. This storage-only change alters none of those flows.

## Sanitized exact provider support request — PREPARED, NOT SENT

Owner approves submission through [Manus Help](https://help.manus.im); use an agreed secure workflow for restricted identifiers/evidence. Parent needs provider tools or a human support owner. No response time, SLA, architecture or available control is assumed.

> **Subject: Security escalation — historical private-document plaintext delivery; scoped containment, inventory and authoritative origin mapping needed**
>
> Site: https://universaloneacademy.com. Supplied published baseline: checkpoint 50929a4f. Incident remains open; current containment and origin state are unverified.
>
> Our restricted historical snapshot, supplied as approximately 06:54 UTC December 7, 2026, reports seven older files (three application documents and four staff CVs) readable unencrypted through public and signed delivery, seven unresolved 403 stub aliases, and seven previously verified encrypted recovery copies. We have not re-read documents or inspected recovery for this source-only implementation.
>
> A prior exact-key encrypted PUT returned 200 for the first object, but signed CloudFront readback returned old plaintext with a cache hit; migration stopped. Strong If-Match returned 412 and an attempted wildcard condition returned 501. We do not assert that the intended origin/version changed, that all objects migrated, or that caching is the sole cause.
>
> Please preserve available gateway/CDN/origin access, capability-issuance, object/write/version and mapping evidence. Confirm tenant-specific logical/physical/version mapping, upload/download/rewritten targets, the first PUT's effect, an authenticated authoritative origin read independent of stale delivery, and supported concurrency/write/readback semantics.
>
> Please identify supported tenant/private-namespace containment and origin/viewer protections that deny anonymous historical private-document delivery while preserving authenticated backend reads and public CMS/images. The managed storage gateway may bypass Express; an application-route block does not close this. Please document capability issuance, lifetime, revocation/expiry and version reach, without rotating shared signing keys indiscriminately.
>
> We need authoritative inventory/completeness evidence covering the seven known actual references, all seven unresolved aliases, archived/deleted references, abandoned/unreferenced uploads, historical versions, replicas and alternate capabilities. Distinguish inaccessible/unknown, authoritatively absent, privately configured/unverified, protected, public ciphertext and public plaintext. Delivery 403/404 alone must not be treated as absence; public ciphertext is not our final privacy target.
>
> After confirmed origin/capability protection and an approved integrity-verified migration, propose a final tenant/private-scope CDN invalidation covering confirmed viewer/rewritten paths and relevant cache variants, with completion evidence and applicable cache-policy limitations. Do not perform a distribution-wide global wildcard or purge first and assume privacy. Then agree one bounded old-link denial pass and authorized integrity checks.
>
> Do not delete objects, versions, evidence or recovery; restore public plaintext; rotate JWT_SECRET/shared signing keys; change DB references; or apply unapproved changes. We request a documented supported plan; operational changes require separate owner approval. Restricted keys, URLs, logs and evidence will be shared only through an agreed secure channel. This request includes no applicant identities, filenames, object keys, signed URLs, document bytes or credentials. Please state actual capabilities, limitations, dependencies and who can execute them. No tooling or SLA is assumed.

## References and remaining external dependencies

Source of requirements and attributed observations: `Universal-One-Technical-Audit-and-9-of-10-Plan.md`, sections 1 and 4, dated December 7, 2026. Existing cited provider-neutral/AWS examples are architectural context, not evidence of this provider's implementation:

- [CloudFront invalidation ordering/limitations](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html).
- [Cache policy and minimum TTL](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cache-key-understand-cache-policy.html).
- [Invalidation paths/variants](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/invalidation-specifying-objects.html).
- [Restricting S3 origin access, only if architecture confirmed](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html).

Not actionable from this repository: provider-side containment, complete authoritative inventory, mapping/version selection, first-PUT investigation, authoritative transport confirmation, capability revocation policy, effective origin/viewer controls, final scoped invalidation, restricted recovery/incident custody and signoff, and separately authorized live denial/integrity evidence. Do not mark any of these complete based on this source change, a fake manifest, a passing test, a PUT response, an Express 404 or the public site's unrelated availability state.
