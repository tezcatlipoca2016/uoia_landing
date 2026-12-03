import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
import type { TrpcContext } from "./_core/context";
import { academyAccessRouter } from "./academyAccessRouter";

const codes = [
  "dummy-school-one",
  "dummy-school-two",
  "dummy-school-three",
  "dummy-school-four",
  "dummy-school-five",
];
const origins = [
  "https://universaloneacademy.com",
  "https://www.universaloneacademy.com",
  "https://uoia-academy-kyh38nq6.manus.space",
];
function caller(
  origin: string,
  host = "internal-upstream:3000",
  protocol = "http"
) {
  const cookies: { options: Record<string, unknown> }[] = [];
  const context = {
    user: null,
    req: {
      headers: {
        origin,
        host,
        "x-forwarded-proto": "http",
        "x-forwarded-host": "untrusted-forwarded-host.example",
      },
      protocol,
      ip: "production-origin-test",
    } as unknown as Request,
    res: {
      setHeader: vi.fn(),
      cookie: (
        _name: string,
        _value: string,
        options: Record<string, unknown>
      ) => cookies.push({ options }),
      clearCookie: vi.fn(),
    } as unknown as Response,
  } as TrpcContext;
  return { api: academyAccessRouter.createCaller(context), context, cookies };
}
beforeEach(() => {
  vi.stubEnv("UOIA_STUDENT_EDTECH_ACCESS_CODES", JSON.stringify(codes));
  vi.stubEnv("JWT_SECRET", "production-ingress-test-key-not-a-real-secret");
});
afterEach(() => vi.unstubAllEnvs());

describe("managed production school-access origins", () => {
  it.each(origins)(
    "allows all five codes from %s despite internal Host/protocol rewriting",
    async origin => {
      for (const code of codes) {
        const test = caller(origin);
        expect((await test.api.unlock({ code })).unlocked).toBe(true);
        expect(test.cookies[0].options).toMatchObject({
          httpOnly: true,
          secure: true,
          sameSite: "strict",
          path: "/api",
        });
        expect(await test.api.lock()).toEqual({ unlocked: false });
        expect(test.context.res.clearCookie).toHaveBeenCalledWith(
          "uoia_school_edtech",
          expect.objectContaining({
            secure: true,
            sameSite: "strict",
            path: "/api",
          })
        );
      }
    }
  );
  it.each([
    "https://evil.example",
    "https://universaloneacademy.com.evil.example",
    "https://other.manus.space",
    "https://universaloneacademy.com:444",
    "https://universaloneacademy.com/path",
    "http://universaloneacademy.com",
    "null",
    "",
  ])("rejects %s even when proxy headers claim the academy", async origin => {
    const test = caller(origin, "universaloneacademy.com", "https");
    test.context.req.headers["x-forwarded-host"] = "universaloneacademy.com";
    test.context.req.headers["x-forwarded-proto"] = "https";
    await expect(test.api.unlock({ code: codes[0] })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(test.api.lock()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      test.api.launch({ toolId: "typebridge" })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(test.cookies).toHaveLength(0);
  });
  it("preserves same-host HTTPS preview access, but rejects another preview host", async () => {
    const host = "3000-school-preview.us5.manus.computer";
    expect(
      (
        await caller(`https://${host}`, host, "https").api.unlock({
          code: codes[0],
        })
      ).unlocked
    ).toBe(true);
    await expect(
      caller(
        `https://${host}`,
        "different-preview.us5.manus.computer",
        "https"
      ).api.unlock({ code: codes[0] })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
