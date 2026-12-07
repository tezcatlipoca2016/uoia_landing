import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type { Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";
import { TRPCError } from "@trpc/server";
import { ENROLLMENT_MAX_FILE_BYTES } from "../shared/fullEnrollment";

export const ENROLLMENT_COOKIE = "enrollment_session";
export const ENROLLMENT_SESSION_SECONDS = 3600;
export const ENROLLMENT_CHALLENGE_MS = 10 * 60 * 1000;
const MAGIC = Buffer.from("UE01");
const ENROLLMENT_PUBLISHED_ORIGINS = new Set([
  "https://universaloneacademy.com",
  "https://www.universaloneacademy.com",
  "https://uoia-academy-kyh38nq6.manus.space",
]);
const secureEnrollmentRequest = (req: Request) =>
  req.protocol === "https" || ENROLLMENT_PUBLISHED_ORIGINS.has(req.headers.origin ?? "");

export function enrollmentError(
  code:
    | "BAD_REQUEST"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "CONFLICT"
    | "TOO_MANY_REQUESTS"
    | "INTERNAL_SERVER_ERROR",
  message = "Enrollment request could not be completed."
) {
  return new TRPCError({ code, message });
}
export function enrollmentKey(purpose: "files" | "session" | "codes" | "rate") {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw enrollmentError("INTERNAL_SERVER_ERROR");
  return Buffer.from(
    hkdfSync(
      "sha256",
      Buffer.from(secret),
      Buffer.from("UOIA-enrollment-v1"),
      Buffer.from(purpose),
      32
    )
  );
}
export const normalizeEnrollmentEmail = (email: string) =>
  email.trim().toLowerCase();
export function secureEqual(a: string, b: string) {
  return timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest()
  );
}
export const enrollmentHash = (bytes: Buffer) =>
  createHash("sha256").update(bytes).digest("hex");
export function enrollmentCodeHash(
  id: string,
  applicationId: number,
  email: string,
  code: string
) {
  return createHmac("sha256", enrollmentKey("codes"))
    .update(
      JSON.stringify([id, applicationId, normalizeEnrollmentEmail(email), code])
    )
    .digest("hex");
}
export function enrollmentCookie(
  req: Request,
  name = ENROLLMENT_COOKIE
): string | null {
  const matches = (req.headers.cookie ?? "")
    .split(";")
    .map(s => s.trim())
    .filter(s => s.startsWith(`${name}=`));
  if (matches.length !== 1) return null;
  const token = matches[0].slice(name.length + 1);
  return token.length > 0 && token.length <= 4096 ? token : null;
}
export function requireEnrollmentOrigin(req: Request) {
  try {
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (!origin || !host) throw new Error();
    // The published ingress may rewrite upstream Host/protocol. Only these
    // exact HTTPS origins bypass that comparison; never trust raw XFH/XFP.
    if (ENROLLMENT_PUBLISHED_ORIGINS.has(origin)) return;
    const url = new URL(origin);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      url.origin !== origin ||
      url.host.toLowerCase() !== host.toLowerCase() ||
      url.protocol !== `${req.protocol}:` ||
      (url.protocol !== "https:" && !(url.protocol === "http:" && local))
    )
      throw new Error();
  } catch {
    throw enrollmentError(
      "FORBIDDEN",
      "Same-origin enrollment request required."
    );
  }
}
export async function signEnrollmentSession(
  applicationId: number,
  email: string
) {
  return new SignJWT({ applicationId, email: normalizeEnrollmentEmail(email) })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setAudience("enrollment")
    .setIssuer("UOIA")
    .setIssuedAt()
    .setExpirationTime(`${ENROLLMENT_SESSION_SECONDS}s`)
    .sign(enrollmentKey("session"));
}
export async function readEnrollmentSession(
  req: Request
): Promise<{
  applicationId: number;
  email: string;
  expiresAtMs: number;
} | null> {
  const token = enrollmentCookie(req);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, enrollmentKey("session"), {
      algorithms: ["HS256"],
      audience: "enrollment",
      issuer: "UOIA",
      requiredClaims: ["iat", "exp", "applicationId", "email"],
      maxTokenAge: "1h",
    });
    if (
      !Number.isSafeInteger(payload.applicationId) ||
      (payload.applicationId as number) <= 0 ||
      typeof payload.email !== "string" ||
      typeof payload.iat !== "number" ||
      typeof payload.exp !== "number" ||
      payload.iat > Date.now() / 1000 ||
      payload.exp <= payload.iat ||
      payload.exp - payload.iat > ENROLLMENT_SESSION_SECONDS
    )
      return null;
    return {
      applicationId: payload.applicationId as number,
      email: normalizeEnrollmentEmail(payload.email),
      expiresAtMs: payload.exp * 1000,
    };
  } catch {
    return null;
  }
}
export function setEnrollmentCookie(
  req: Request,
  res: Response,
  token: string
) {
  res.cookie(ENROLLMENT_COOKIE, token, {
    httpOnly: true,
    secure: secureEnrollmentRequest(req),
    sameSite: "strict",
    path: "/api",
    maxAge: ENROLLMENT_SESSION_SECONDS * 1000,
  });
}
export function clearEnrollmentCookie(req: Request, res: Response) {
  res.clearCookie(ENROLLMENT_COOKIE, {
    httpOnly: true,
    secure: secureEnrollmentRequest(req),
    sameSite: "strict",
    path: "/api",
  });
}

// Express resolves req.ip through the explicitly trusted immediate managed
// gateway. Never parse a caller-supplied X-Forwarded-For header ourselves.
// Durable per-application throttles and attempt caps are enforced separately under a DB lock.
const ipWindows = new Map<string, { count: number; expires: number }>();
export function guardEnrollmentIp(
  req: Request,
  action: "access" | "verify",
  now = Date.now()
) {
  ipWindows.forEach((value, key) => {
    if (value.expires <= now) ipWindows.delete(key);
  });
  const key = createHmac("sha256", enrollmentKey("rate"))
    .update(`${action}:${req.ip || req.socket?.remoteAddress || "unknown"}`)
    .digest("hex");
  const value = ipWindows.get(key);
  const limit = action === "access" ? 10 : 30;
  if ((!value && ipWindows.size >= 5000) || (value && value.count >= limit))
    throw enrollmentError("TOO_MANY_REQUESTS", "Please try again later.");
  if (value) value.count++;
  else ipWindows.set(key, { count: 1, expires: now + 15 * 60 * 1000 });
}

export function encryptEnrollmentFile(
  bytes: Buffer,
  packetId: string,
  requirementId: string
): Buffer {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", enrollmentKey("files"), nonce);
  cipher.setAAD(Buffer.from(JSON.stringify([packetId, requirementId])));
  const encrypted = Buffer.concat([cipher.update(bytes), cipher.final()]);
  return Buffer.concat([MAGIC, nonce, cipher.getAuthTag(), encrypted]);
}
export function decryptEnrollmentFile(
  envelope: Buffer,
  packetId: string,
  requirementId: string
): Buffer {
  try {
    if (
      envelope.length <= 32 ||
      envelope.length > ENROLLMENT_MAX_FILE_BYTES + 32 ||
      !envelope.subarray(0, 4).equals(MAGIC)
    )
      throw new Error();
    const decipher = createDecipheriv(
      "aes-256-gcm",
      enrollmentKey("files"),
      envelope.subarray(4, 16)
    );
    decipher.setAAD(Buffer.from(JSON.stringify([packetId, requirementId])));
    decipher.setAuthTag(envelope.subarray(16, 32));
    return Buffer.concat([
      decipher.update(envelope.subarray(32)),
      decipher.final(),
    ]);
  } catch {
    throw enrollmentError(
      "BAD_REQUEST",
      "A document could not be validated. Please upload it again."
    );
  }
}

const extensions: Record<string, readonly string[]> = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
};
export function validateEnrollmentFile(
  bytes: Buffer,
  originalName: string,
  mimeType: string
) {
  if (!bytes.length || bytes.length > ENROLLMENT_MAX_FILE_BYTES)
    throw enrollmentError("BAD_REQUEST", "Document size is not allowed.");
  const leaf = originalName.normalize("NFKC").split(/[\\/]/).pop() ?? "";
  const ext = leaf.match(/\.[a-zA-Z0-9]+$/)?.[0].toLowerCase() ?? "";
  if (!extensions[mimeType]?.includes(ext))
    throw enrollmentError(
      "BAD_REQUEST",
      "Use a PDF, JPEG, or PNG document with a matching file extension."
    );
  let valid = false;
  if (mimeType === "application/pdf") {
    const text = bytes.toString("latin1");
    const decodedNames = text.replace(/#[0-9a-f]{2}/gi, value =>
      String.fromCharCode(parseInt(value.slice(1), 16))
    );
    valid =
      /^(?:%PDF-1\.[0-9]|%PDF-2\.0)/.test(text) &&
      /%%EOF\s*$/.test(text.slice(-1024)) &&
      !/\/(?:JavaScript|JS|Launch|EmbeddedFile|RichMedia|OpenAction|AA)\b/i.test(
        decodedNames
      );
  } else if (mimeType === "image/jpeg") {
    valid =
      bytes.length >= 4 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff &&
      bytes.subarray(-2).equals(Buffer.from([0xff, 0xd9]));
  } else if (mimeType === "image/png") {
    valid =
      bytes.length >= 45 &&
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
      bytes.readUInt32BE(8) === 13 &&
      bytes.subarray(12, 16).toString("ascii") === "IHDR" &&
      bytes.readUInt32BE(16) > 0 &&
      bytes.readUInt32BE(20) > 0;
    let offset = 8,
      ended = false,
      imageData = false;
    while (valid && offset + 12 <= bytes.length) {
      const size = bytes.readUInt32BE(offset);
      const type = bytes.subarray(offset + 4, offset + 8).toString("ascii");
      if (size > bytes.length - offset - 12 || !/^[A-Za-z]{4}$/.test(type)) {
        valid = false;
        break;
      }
      if (type === "IDAT" && size > 0) imageData = true;
      offset += size + 12;
      if (type === "IEND") {
        ended = size === 0 && offset === bytes.length;
        break;
      }
    }
    valid = valid && ended && imageData;
  }
  if (!valid)
    throw enrollmentError(
      "BAD_REQUEST",
      "Document format could not be validated."
    );
  const base =
    leaf
      .slice(0, -ext.length)
      .replace(/[^a-zA-Z0-9 _-]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120) || "enrollment-document";
  return {
    fileName: `${base}${ext}`,
    mimeType,
    sizeBytes: bytes.length,
    contentHash: enrollmentHash(bytes),
  };
}

export async function readBoundedEnrollmentResponse(
  response: globalThis.Response,
  expectedBytes: number
): Promise<Buffer> {
  if (
    !response.ok ||
    !response.body ||
    expectedBytes <= 0 ||
    expectedBytes > ENROLLMENT_MAX_FILE_BYTES + 32
  )
    throw enrollmentError(
      "BAD_REQUEST",
      "A document could not be validated. Please upload it again."
    );
  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > expectedBytes) throw new Error();
      chunks.push(Buffer.from(value));
    }
    if (size !== expectedBytes) throw new Error();
    return Buffer.concat(chunks, size);
  } catch {
    await reader.cancel().catch(() => undefined);
    throw enrollmentError(
      "BAD_REQUEST",
      "A document could not be validated. Please upload it again."
    );
  } finally {
    reader.releaseLock();
  }
}
