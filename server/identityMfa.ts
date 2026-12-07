import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { adminGoogleAccounts, identityMfaCredentials, staffAccounts } from "../drizzle/schema";
import { getDb } from "./db";
import { identityDigest, identityUnavailable, loginFailure } from "./identitySecurity";

const principal = (email: string) => identityDigest("mfa-principal", email.trim().toLowerCase());
const encryptionKey = () => Buffer.from(identityDigest("mfa-encryption", "aes-256-gcm"), "hex");
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function encodeTotpSecret(bytes: Buffer) {
  let bits = 0, value = 0, output = "";
  for (const byte of Array.from(bytes)) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { output += alphabet[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits) output += alphabet[(value << (5 - bits)) & 31];
  return output;
}
export function totpForStep(secret: Buffer, step: number) {
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac("sha1", secret).update(counter).digest();
  const offset = digest[digest.length - 1] & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
function matchingStep(secret: Buffer, proof: string, now: number, lastStep: number) {
  if (!/^\d{6}$/.test(proof)) return null;
  const current = Math.floor(now / 30_000);
  for (const step of [current, current - 1, current + 1]) if (step > lastStep && timingSafeEqual(Buffer.from(proof), Buffer.from(totpForStep(secret, step)))) return step;
  return null;
}
function encrypt(secret: Buffer, aad: string) {
  const iv = randomBytes(12); const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  cipher.setAAD(Buffer.from(aad));
  return Buffer.concat([iv, cipher.update(secret), cipher.final(), cipher.getAuthTag()]).toString("base64url");
}
function decrypt(value: string, aad: string) {
  const data = Buffer.from(value, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), data.subarray(0, 12));
  decipher.setAAD(Buffer.from(aad)); decipher.setAuthTag(data.subarray(-16));
  return Buffer.concat([decipher.update(data.subarray(12, -16)), decipher.final()]);
}
async function database() { const db = await getDb(); if (!db) throw identityUnavailable(); return db; }
export async function mfaEnabled(email: string) {
  const [row] = await (await database()).select().from(identityMfaCredentials).where(eq(identityMfaCredentials.principalHash, principal(email))).limit(1);
  return Boolean(row?.enabledAtMs);
}
/** Only invoke after primary authentication succeeds. Unknown/non-enrolled users are unchanged. */
export async function enforceMfa(email: string, proof?: string, now = Date.now()) {
  const key = principal(email);
  const accepted = await (await database()).transaction(async tx => {
    const [row] = await tx.select().from(identityMfaCredentials).where(eq(identityMfaCredentials.principalHash, key)).limit(1).for("update");
    if (!row?.enabledAtMs) return true;
    if (!proof || !row.secretCiphertext) return false;
    const step = matchingStep(decrypt(row.secretCiphertext, key), proof, now, row.lastUsedStep);
    if (step !== null) {
      await tx.update(identityMfaCredentials).set({ lastUsedStep: step }).where(eq(identityMfaCredentials.principalHash, key));
      return true;
    }
    if (!/^[a-f0-9]{32}$/.test(proof)) return false;
    const hashes = JSON.parse(row.recoveryHashes) as string[];
    const hash = identityDigest(`mfa-recovery/${key}`, proof);
    if (!Array.isArray(hashes) || !hashes.includes(hash)) return false;
    await tx.update(identityMfaCredentials).set({ recoveryHashes: JSON.stringify(hashes.filter(x => x !== hash)) }).where(eq(identityMfaCredentials.principalHash, key));
    return true;
  });
  if (!accepted) throw loginFailure();
}
export async function beginMfaEnrollment(email: string, now = Date.now()) {
  const key = principal(email); const secret = randomBytes(20);
  const ciphertext = encrypt(secret, key);
  await (await database()).transaction(async tx => {
    await tx.insert(identityMfaCredentials).values({ principalHash: key, recoveryHashes: "[]", lastUsedStep: -1 }).onDuplicateKeyUpdate({ set: { principalHash: key } });
    const [row] = await tx.select().from(identityMfaCredentials).where(eq(identityMfaCredentials.principalHash, key)).limit(1).for("update");
    if (row?.enabledAtMs) throw loginFailure();
    await tx.update(identityMfaCredentials).set({ pendingCiphertext: ciphertext, pendingExpiresAtMs: now + 10 * 60 * 1000 }).where(eq(identityMfaCredentials.principalHash, key));
  });
  const encoded = encodeTotpSecret(secret);
  // This is a local authenticator URI, never a remote QR-code service.
  return { secret: encoded, uri: `otpauth://totp/UOIA:${encodeURIComponent(email)}?secret=${encoded}&issuer=UOIA&algorithm=SHA1&digits=6&period=30`, expiresAtMs: now + 10 * 60 * 1000 };
}
export async function confirmMfaEnrollment(email: string, proof: string, now = Date.now()) {
  const key = principal(email); const recoveryCodes = Array.from({ length: 10 }, () => randomBytes(16).toString("hex"));
  await (await database()).transaction(async tx => {
    const [row] = await tx.select().from(identityMfaCredentials).where(eq(identityMfaCredentials.principalHash, key)).limit(1).for("update");
    if (!row || row.enabledAtMs || !row.pendingCiphertext || !row.pendingExpiresAtMs || row.pendingExpiresAtMs <= now) throw loginFailure();
    const step = matchingStep(decrypt(row.pendingCiphertext, key), proof, now, -1);
    if (step === null) throw loginFailure();
    await tx.update(identityMfaCredentials).set({ secretCiphertext: row.pendingCiphertext, pendingCiphertext: null, pendingExpiresAtMs: null, enabledAtMs: now, lastUsedStep: step, recoveryHashes: JSON.stringify(recoveryCodes.map(code => identityDigest(`mfa-recovery/${key}`, code))) }).where(eq(identityMfaCredentials.principalHash, key));
    // Enabling revokes BOTH primary-auth methods, including outstanding Google challenges.
    await tx.update(staffAccounts).set({ sessionVersion: sql`${staffAccounts.sessionVersion} + 1` }).where(eq(staffAccounts.email, email.trim().toLowerCase()));
    await tx.update(adminGoogleAccounts).set({ sessionVersion: sql`${adminGoogleAccounts.sessionVersion} + 1` }).where(eq(adminGoogleAccounts.email, email.trim().toLowerCase()));
  });
  return { recoveryCodes };
}

/** Reset requires primary reauthentication plus a current TOTP or unused offline code.
 * There is deliberately no email-only/helpdesk bypass or global MFA toggle.
 */
export async function resetMfaEnrollment(email: string, proof: string) {
  await enforceMfa(email, proof);
  const key = principal(email);
  await (await database()).transaction(async tx => {
    await tx.update(identityMfaCredentials).set({ secretCiphertext: null, pendingCiphertext: null, pendingExpiresAtMs: null, enabledAtMs: null, lastUsedStep: -1, recoveryHashes: "[]" }).where(eq(identityMfaCredentials.principalHash, key));
    await tx.update(staffAccounts).set({ sessionVersion: sql`${staffAccounts.sessionVersion} + 1` }).where(eq(staffAccounts.email, email.trim().toLowerCase()));
    await tx.update(adminGoogleAccounts).set({ sessionVersion: sql`${adminGoogleAccounts.sessionVersion} + 1` }).where(eq(adminGoogleAccounts.email, email.trim().toLowerCase()));
  });
}
