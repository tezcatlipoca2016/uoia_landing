import { describe, expect, it } from "vitest";

describe("Resend project credential", () => {
  it("authenticates a read-only domain lookup", async () => {
    const apiKey = process.env.RESEND_API_KEY;
    expect(apiKey).toMatch(/^re_/);

    const response = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    expect(response.ok).toBe(true);
    const payload = await response.json() as {
      data?: Array<{ name?: string; status?: string; capabilities?: { sending?: string } }>;
    };
    expect(Array.isArray(payload.data)).toBe(true);

    const academyDomain = payload.data?.find(domain => domain.name?.toLowerCase() === "universaloneacademy.com");
    expect(academyDomain).toBeDefined();
    expect(academyDomain?.status).toBe("verified");
    expect(academyDomain?.capabilities?.sending).toBe("enabled");
  }, 20_000);
});
