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
      data?: Array<{ id?: string; name?: string; status?: string; capabilities?: { sending?: string } }>;
    };
    expect(Array.isArray(payload.data)).toBe(true);

    const academyDomain = payload.data?.find(domain => domain.name?.toLowerCase() === "universaloneacademy.com");
    expect(academyDomain).toBeDefined();
    // Overall status can be partial while an additional optional return-path record
    // is pending. Check the website's actual sending records, not unrelated DNS.
    expect(["verified", "partially_verified"]).toContain(academyDomain?.status);
    expect(academyDomain?.capabilities?.sending).toBe("enabled");
    const detail = await fetch(`https://api.resend.com/domains/${academyDomain?.id}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    expect(detail.ok).toBe(true);
    const domain = await detail.json() as { records: Array<{ record: string; name: string; status: string }> };
    expect(domain.records.find(record => record.record === "DKIM")?.status).toBe("verified");
    const sendingRecords = domain.records.filter(record => record.record === "SPF" && record.name === "send");
    expect(sendingRecords.length).toBeGreaterThanOrEqual(2);
    expect(sendingRecords.every(record => record.status === "verified")).toBe(true);
  }, 20_000);
});
