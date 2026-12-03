import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { TRPCError } from "@trpc/server";

/** Intentionally server-only. Never import this module from client or shared code. */
export function getAcademyAccessCodes(): readonly string[] {
  try {
    const codes: unknown = JSON.parse(
      process.env.UOIA_STUDENT_EDTECH_ACCESS_CODES || "[]"
    );
    if (
      !Array.isArray(codes) ||
      codes.length !== 5 ||
      codes.some(
        code =>
          typeof code !== "string" ||
          code.length < 8 ||
          code.length > 128 ||
          code.trim() !== code
      ) ||
      new Set(codes).size !== codes.length
    )
      throw new Error();
    return codes;
  } catch {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message:
        "School access is temporarily unavailable. Please contact your teacher.",
    });
  }
}

export function academyAccessConfigured(): boolean {
  try {
    return (
      getAcademyAccessCodes().length === 5 && Boolean(process.env.JWT_SECRET)
    );
  } catch {
    return false;
  }
}

export function matchesAcademyAccessCode(value: string): boolean {
  const incoming = createHash("sha256").update(value).digest();
  let match = 0;
  for (const code of getAcademyAccessCodes()) {
    match |= Number(
      timingSafeEqual(incoming, createHash("sha256").update(code).digest())
    );
  }
  return Boolean(match);
}

/** Rotating any school code invalidates previously issued academy launch sessions. */
export function academyAccessCodesVersion(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret)
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message:
        "School access is temporarily unavailable. Please contact your teacher.",
    });
  return createHmac("sha256", secret)
    .update("uoia-school-codes-v1\0")
    .update(JSON.stringify(getAcademyAccessCodes()))
    .digest("hex");
}
