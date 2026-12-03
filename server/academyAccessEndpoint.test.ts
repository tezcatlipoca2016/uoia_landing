import "dotenv/config";
import { expect, it } from "vitest";
import { importJWK, jwtVerify } from "jose";
import { getAcademyAccessCodes } from "./academyAccessConfig";

it.runIf(process.env.VALIDATE_MANAGED_SCHOOL_ACCESS === "1")(
  "validates all managed school codes against the selected trusted academy API without payment or personal records",
  async () => {
    const origin =
      process.env.SCHOOL_ACCESS_TEST_ORIGIN || "http://localhost:3000";
    if (
      ![
        "http://localhost:3000",
        "https://universaloneacademy.com",
        "https://www.universaloneacademy.com",
        "https://uoia-academy-kyh38nq6.manus.space",
      ].includes(origin)
    )
      throw new Error("Unapproved school-access validation destination");
    const call = async (
      name: string,
      value: unknown,
      cookie?: string,
      requestOrigin = origin
    ) => {
      const response = await fetch(`${origin}/api/trpc/academyAccess.${name}`, {
        method: "POST",
        headers: {
          origin: requestOrigin,
          "content-type": "application/json",
          ...(cookie ? { cookie } : {}),
        },
        body: JSON.stringify({ json: value }),
        redirect: "error",
      });
      return { response, data: (await response.json()).result?.data?.json };
    };
    const status = async (cookie?: string) => {
      const response = await fetch(`${origin}/api/trpc/academyAccess.status`, {
        headers: cookie ? { cookie } : {},
        redirect: "error",
      });
      expect(response.status).toBe(200);
      return (await response.json()).result.data.json;
    };
    const pubResponse = await fetch(
      `${origin}/api/trpc/academyAccess.publicKey`,
      { redirect: "error" }
    );
    expect(pubResponse.status).toBe(200);
    const pub = (await pubResponse.json()).result.data.json;
    const publicKey = await importJWK(pub.jwk, "EdDSA");
    expect((await status()).unlocked).toBe(false);
    const codes = getAcademyAccessCodes();
    expect(codes.length).toBe(5);
    for (const code of codes) {
      const unlock = await call("unlock", { code });
      expect(unlock.response.status).toBe(200);
      expect(unlock.data?.unlocked).toBe(true);
      const setCookie = unlock.response.headers.get("set-cookie") || "";
      expect(setCookie.includes("HttpOnly")).toBe(true);
      expect(setCookie.includes("SameSite=Strict")).toBe(true);
      expect(setCookie.includes("Path=/api")).toBe(true);
      if (origin.startsWith("https://"))
        expect(setCookie.includes("Secure")).toBe(true);
      const cookie = setCookie.split(";")[0];
      expect((await status(cookie)).unlocked).toBe(true);
      for (const toolId of ["typebridge", "starnetquest", "amoxcalli"]) {
        const launched = await call("launch", { toolId }, cookie);
        expect(launched.response.status).toBe(200);
        const ticket = new URL(launched.data.launchUrl).hash.slice(
          "#ticket=".length
        );
        const verified = await jwtVerify(
          decodeURIComponent(ticket),
          publicKey,
          {
            algorithms: ["EdDSA"],
            issuer: "https://universaloneacademy.com",
            audience: toolId,
          }
        );
        expect(verified.payload.scope).toBe("school_edtech");
        expect(verified.payload.access).toBe("included");
        expect(JSON.stringify(verified.payload).includes(code)).toBe(false);
      }
      const locked = await call("lock", null, cookie);
      expect(locked.response.status).toBe(200);
      expect(locked.data?.unlocked).toBe(false);
      const clearCookie = locked.response.headers.get("set-cookie") || "";
      expect(clearCookie.includes("Expires=Thu, 01 Jan 1970")).toBe(true);
      if (origin.startsWith("https://"))
        expect(clearCookie.includes("Secure")).toBe(true);
      // Model the browser processing the expired cookie; old bearer tokens are not
      // centrally revoked by a local lock, which clears this browser's cookie only.
      expect((await status()).unlocked).toBe(false);
    }
    const invalid = await call("unlock", {
      code: "deliberately-invalid-smoke-test-code",
    });
    expect(invalid.response.status).toBe(401);
    expect(invalid.response.headers.get("set-cookie")).toBeNull();
    for (const name of ["unlock", "lock", "launch"]) {
      // Never send a real school code to a hostile destination or use it in the
      // negative-origin checks: the URL always stays on the selected academy.
      const hostile = await call(
        name,
        name === "unlock"
          ? { code: "dummy-origin-test" }
          : name === "launch"
            ? { toolId: "amoxcalli" }
            : null,
        undefined,
        "https://attacker.example"
      );
      expect(hostile.response.status).toBe(403);
      expect(hostile.response.headers.get("set-cookie")).toBeNull();
    }
  },
  90000
);
