import "dotenv/config";
import { expect, it } from "vitest";
import { importJWK, jwtVerify } from "jose";
import { getAcademyAccessCodes } from "./academyAccessConfig";

it.runIf(process.env.VALIDATE_MANAGED_SCHOOL_ACCESS === "1")("validates each managed school code against the running local API without payment or personal records", async () => {
  const origin = "http://localhost:3000";
  const call = async (name: string, value: unknown, cookie?: string) => {
    const response = await fetch(`${origin}/api/trpc/academyAccess.${name}`, { method: "POST", headers: { origin, "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: JSON.stringify({ json: value }) });
    return { response, data: (await response.json()).result?.data?.json };
  };
  const pubResponse = await fetch(`${origin}/api/trpc/academyAccess.publicKey`);
  expect(pubResponse.status).toBe(200);
  const pub = (await pubResponse.json()).result.data.json;
  const publicKey = await importJWK(pub.jwk, "EdDSA");
  for (const code of getAcademyAccessCodes()) {
    const unlock = await call("unlock", { code });
    expect(unlock.response.status).toBe(200);
    expect(unlock.data?.unlocked).toBe(true);
    const setCookie = unlock.response.headers.get("set-cookie") || "";
    expect(setCookie.includes("HttpOnly")).toBe(true);
    expect(setCookie.includes("SameSite=Strict")).toBe(true);
    const cookie = setCookie.split(";")[0];
    for (const toolId of ["typebridge", "starnetquest", "amoxcalli"]) {
      const launched = await call("launch", { toolId }, cookie);
      expect(launched.response.status).toBe(200);
      const ticket = new URL(launched.data.launchUrl).hash.slice("#ticket=".length);
      const verified = await jwtVerify(decodeURIComponent(ticket), publicKey, { algorithms: ["EdDSA"], issuer: "https://universaloneacademy.com", audience: toolId });
      expect(verified.payload.scope).toBe("school_edtech");
      expect(verified.payload.access).toBe("included");
      expect(JSON.stringify(verified.payload).includes(code)).toBe(false);
    }
    const locked = await call("lock", null, cookie);
    expect(locked.response.status).toBe(200);
    expect(locked.data?.unlocked).toBe(false);
    expect(locked.response.headers.get("set-cookie")?.includes("Expires=Thu, 01 Jan 1970")).toBe(true);
  }
});
