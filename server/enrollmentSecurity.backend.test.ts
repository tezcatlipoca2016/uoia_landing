import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
import { SignJWT } from "jose";
import { randomUUID } from "node:crypto";
import {
  clearEnrollmentCookie,
  decryptEnrollmentFile,
  encryptEnrollmentFile,
  enrollmentCodeHash,
  enrollmentCookie,
  enrollmentKey,
  guardEnrollmentIp,
  normalizeEnrollmentEmail,
  readBoundedEnrollmentResponse,
  readEnrollmentSession,
  requireEnrollmentOrigin,
  secureEqual,
  setEnrollmentCookie,
  signEnrollmentSession,
  validateEnrollmentFile,
} from "./enrollmentSecurity";
import { ENROLLMENT_MAX_FILE_BYTES } from "../shared/fullEnrollment";
const req = (headers: Record<string, string> = {}, protocol = "https") =>
  ({ headers, protocol, socket: { remoteAddress: randomUUID() } }) as Request;
const pdf = Buffer.from(
  "%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n"
);
beforeEach(() => {
  process.env.JWT_SECRET =
    "mock-enrollment-secret-not-a-real-production-secret";
});

describe("enrollment cryptographic boundary", () => {
  it("encrypts opaque envelopes with fresh nonces and purpose-separated keys", () => {
    const a = encryptEnrollmentFile(pdf, "packet", "curp"),
      b = encryptEnrollmentFile(pdf, "packet", "curp");
    expect(a.equals(b)).toBe(false);
    expect(a.includes(pdf)).toBe(false);
    expect(a.length).toBe(pdf.length + 32);
    expect(decryptEnrollmentFile(a, "packet", "curp")).toEqual(pdf);
    expect(enrollmentKey("files").equals(enrollmentKey("session"))).toBe(false);
  });
  it("rejects packet/slot swaps and ciphertext/tag tampering", () => {
    const bytes = encryptEnrollmentFile(pdf, "packet", "curp");
    expect(() => decryptEnrollmentFile(bytes, "other", "curp")).toThrow(
      "could not be validated"
    );
    expect(() =>
      decryptEnrollmentFile(bytes, "packet", "birth-certificate")
    ).toThrow();
    bytes[20] ^= 1;
    expect(() => decryptEnrollmentFile(bytes, "packet", "curp")).toThrow();
    expect(() =>
      decryptEnrollmentFile(Buffer.from("public file"), "packet", "curp")
    ).toThrow();
  });
  it("binds OTP hashes to challenge, application, email and code", () => {
    const hash = enrollmentCodeHash(
      "challenge",
      1,
      " Parent@Example.test ",
      "123456"
    );
    expect(hash).toHaveLength(64);
    expect(hash).toBe(
      enrollmentCodeHash("challenge", 1, "parent@example.test", "123456")
    );
    expect(hash).not.toBe(
      enrollmentCodeHash("challenge", 1, "changed@example.test", "123456")
    );
    expect(hash).not.toBe(
      enrollmentCodeHash("other", 1, "parent@example.test", "123456")
    );
    expect(secureEqual("secret", "secret")).toBe(true);
    expect(secureEqual("secret", "longer nonmatching value")).toBe(false);
    expect(normalizeEnrollmentEmail(" Family@EXAMPLE.test ")).toBe(
      "family@example.test"
    );
  });
  it("fails closed without a configured server secret", () => {
    delete process.env.JWT_SECRET;
    expect(() => encryptEnrollmentFile(pdf, "packet", "curp")).toThrow(
      "could not be completed"
    );
  });
});
describe("enrollment scoped session and origin", () => {
  it("uses a one-hour strict audience/issuer session and HttpOnly scoped cookie", async () => {
    const token = await signEnrollmentSession(17, " Parent@Example.test ");
    const family = await readEnrollmentSession(
      req({ cookie: `enrollment_session=${token}` })
    );
    expect(family).toMatchObject({
      applicationId: 17,
      email: "parent@example.test",
    });
    const calls: unknown[][] = [];
    const res = {
      cookie: (...args: unknown[]) => calls.push(args),
      clearCookie: (...args: unknown[]) => calls.push(args),
    } as unknown as Response;
    setEnrollmentCookie(req(), res, token);
    clearEnrollmentCookie(req(), res);
    expect(calls[0]).toEqual([
      "enrollment_session",
      token,
      {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/api",
        maxAge: 3600000,
      },
    ]);
    expect(calls[1]).toEqual([
      "enrollment_session",
      { httpOnly: true, secure: true, sameSite: "strict", path: "/api" },
    ]);
    setEnrollmentCookie(req({}, "http"), res, token);
    expect(calls[2][2]).toMatchObject({ secure: false });
  });
  it("returns null for missing, duplicate, expired, forged, wrong-audience or overlong sessions", async () => {
    expect(await readEnrollmentSession(req())).toBeNull();
    expect(
      enrollmentCookie(
        req({ cookie: "enrollment_session=a; enrollment_session=b" })
      )
    ).toBeNull();
    expect(
      await readEnrollmentSession(req({ cookie: "enrollment_session=forged" }))
    ).toBeNull();
    const now = Math.floor(Date.now() / 1000);
    const make = (
      aud: string,
      iss: string,
      alg: string,
      iat: number,
      exp: number
    ) =>
      new SignJWT({ applicationId: 1, email: "a@example.test" })
        .setProtectedHeader({ alg })
        .setAudience(aud)
        .setIssuer(iss)
        .setIssuedAt(iat)
        .setExpirationTime(exp)
        .sign(enrollmentKey("session"));
    for (const token of await Promise.all([
      make("other", "UOIA", "HS256", now, now + 3600),
      make("enrollment", "other", "HS256", now, now + 3600),
      make("enrollment", "UOIA", "HS384", now, now + 3600),
      make("enrollment", "UOIA", "HS256", now - 4000, now - 1),
      make("enrollment", "UOIA", "HS256", now, now + 7200),
    ]))
      expect(
        await readEnrollmentSession(
          req({ cookie: `enrollment_session=${token}` })
        )
      ).toBeNull();
  });
  it("requires exact same origin and permits HTTP localhost for tests", () => {
    expect(() =>
      requireEnrollmentOrigin(
        req({ origin: "https://school.test", host: "school.test" })
      )
    ).not.toThrow();
    expect(() =>
      requireEnrollmentOrigin(
        req({ origin: "http://localhost:3000", host: "localhost:3000" }, "http")
      )
    ).not.toThrow();
    for (const request of [
      req(),
      req({ origin: "null", host: "school.test" }),
      req({ origin: "https://attacker.test", host: "school.test" }),
      req({ origin: "https://school.test:444", host: "school.test" }),
      req({ origin: "http://school.test", host: "school.test" }, "http"),
      req({ origin: "https://school.test/path", host: "school.test" }),
    ])
      expect(() => requireEnrollmentOrigin(request)).toThrow("Same-origin");
  });
  it("accepts only exact published HTTPS origins behind an internal HTTP proxy and keeps cookies Secure", () => {
    const res = { cookie: vi.fn(), clearCookie: vi.fn() } as unknown as Response;
    for (const origin of ["https://universaloneacademy.com", "https://www.universaloneacademy.com", "https://uoia-academy-kyh38nq6.manus.space"]) {
      const request = req({ origin, host: "internal-upstream:3000" }, "http");
      expect(() => requireEnrollmentOrigin(request)).not.toThrow();
      setEnrollmentCookie(request, res, "mock-session");
      clearEnrollmentCookie(request, res);
      expect(res.cookie).toHaveBeenLastCalledWith("enrollment_session", "mock-session", expect.objectContaining({ secure: true, httpOnly: true, sameSite: "strict", path: "/api" }));
      expect(res.clearCookie).toHaveBeenLastCalledWith("enrollment_session", expect.objectContaining({ secure: true, httpOnly: true, sameSite: "strict", path: "/api" }));
    }
    for (const origin of ["https://universaloneacademy.com.attacker.test", "https://other.manus.space", "http://universaloneacademy.com", "https://universaloneacademy.com/path", "null"]) {
      expect(() => requireEnrollmentOrigin(req({ origin, host: "internal-upstream:3000", "x-forwarded-host": "universaloneacademy.com", "x-forwarded-proto": "https" }, "http"))).toThrow("Same-origin");
    }
  });
  it("bounds repeated IP attempts without trusting forwarded headers", () => {
    const request = req({ "x-forwarded-for": "spoofed" });
    for (let i = 0; i < 10; i++) guardEnrollmentIp(request, "access");
    expect(() => guardEnrollmentIp(request, "access")).toThrow(
      "try again later"
    );
    guardEnrollmentIp(request, "access", Date.now() + 16 * 60 * 1000);
  });
});
describe("enrollment formats and encrypted object size", () => {
  it("accepts a PDF and sanitizes path, control and HTML filename characters", () => {
    expect(
      validateEnrollmentFile(pdf, "../../<family>\r\n.pdf", "application/pdf")
    ).toMatchObject({
      fileName: "family.pdf",
      mimeType: "application/pdf",
      sizeBytes: pdf.length,
    });
    expect(
      validateEnrollmentFile(
        Buffer.from([255, 216, 255, 224, 0, 0, 255, 217]),
        "scan.JPEG",
        "image/jpeg"
      ).fileName
    ).toBe("scan.jpeg");
  });
  it("rejects empty, oversized, spoofed, active and truncated files", () => {
    for (const [bytes, name, mime] of [
      [Buffer.alloc(0), "a.pdf", "application/pdf"],
      [Buffer.alloc(ENROLLMENT_MAX_FILE_BYTES + 1), "a.pdf", "application/pdf"],
      [pdf, "a.html", "application/pdf"],
      [Buffer.from("<script>alert(1)</script>"), "a.pdf", "application/pdf"],
      [pdf, "a.png", "image/png"],
      [
        Buffer.from("%PDF-1.7\n/JavaScript (evil)\n%%EOF"),
        "a.pdf",
        "application/pdf",
      ],
      [Buffer.from("%PDF-1.7"), "a.pdf", "application/pdf"],
      [Buffer.from([255, 216, 255, 224]), "a.jpg", "image/jpeg"],
    ] as const)
      expect(() => validateEnrollmentFile(bytes, name, mime)).toThrow();
  });
  it("reads only the exact bounded encrypted size and rejects missing/extra bytes", async () => {
    expect(
      await readBoundedEnrollmentResponse(
        new globalThis.Response(Buffer.from("abcd")),
        4
      )
    ).toEqual(Buffer.from("abcd"));
    await expect(
      readBoundedEnrollmentResponse(
        new globalThis.Response(Buffer.from("abcde")),
        4
      )
    ).rejects.toThrow("could not be validated");
    await expect(
      readBoundedEnrollmentResponse(
        new globalThis.Response(Buffer.from("abc")),
        4
      )
    ).rejects.toThrow();
    await expect(
      readBoundedEnrollmentResponse(
        new globalThis.Response(null, { status: 404 }),
        4
      )
    ).rejects.toThrow();
  });
});

describe("managed gateway enrollment throttling", () => {
  it("separates trusted resolved client IPs sharing the same gateway and ignores raw forwarded-header changes", () => {
    const gatewayRequest = req();
    const first = { ...gatewayRequest, ip: randomUUID() } as Request;
    const second = { ...gatewayRequest, ip: randomUUID() } as Request;
    for (let i = 0; i < 10; i++) guardEnrollmentIp(first, "access");
    first.headers["x-forwarded-for"] = randomUUID();
    expect(() => guardEnrollmentIp(first, "access")).toThrow("try again later");
    expect(() => guardEnrollmentIp(second, "access")).not.toThrow();
  });
});
