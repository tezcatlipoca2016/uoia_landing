import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

import { appRouter, becaPionerosInput } from "./routers";

const validLead = {
  parentName: "María García",
  email: "maria@example.com",
  phone: "999 123 4567",
  childName: "Sofía García",
  childAge: 13,
  city: "Mérida",
  schoolChallenge: "math_stem" as const,
  motivation: "Quiere aprender programación y desarrollar proyectos creativos.",
  consent: true as const,
  website: "",
  utmSource: "facebook",
  utmMedium: "paid_social",
  utmCampaign: "beca-pioneros-ia",
  referralName: "Familia López",
};

const campaignPageSource = readFileSync(resolve(process.cwd(), "client/src/pages/BecaPionerosIA.tsx"), "utf8");

function publicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("Beca Pioneros en IA lead validation", () => {
  it("accepts a complete campaign lead with Meta attribution", () => {
    expect(becaPionerosInput.safeParse(validLead).success).toBe(true);
  });

  it("rejects students outside the campaign age range", () => {
    expect(becaPionerosInput.safeParse({ ...validLead, childAge: 18 }).success).toBe(false);
  });

  it("requires the family to identify the student’s main school challenge", () => {
    const { schoolChallenge: _schoolChallenge, ...leadWithoutChallenge } = validLead;
    expect(becaPionerosInput.safeParse(leadWithoutChallenge).success).toBe(false);
  });

  it("requires contact consent", () => {
    expect(becaPionerosInput.safeParse({ ...validLead, consent: false }).success).toBe(false);
  });

  it("accepts an optional referral source while limiting it to a safe CRM length", () => {
    expect(becaPionerosInput.safeParse({ ...validLead, referralName: "Instagram · Code: CONKAL26" }).success).toBe(true);
    expect(becaPionerosInput.safeParse({ ...validLead, referralName: "r".repeat(201) }).success).toBe(false);
  });

  it("asks who referred the family and supports referral parameters in the campaign link", () => {
    expect(campaignPageSource).toContain("¿Quién te recomendó esta convocatoria?");
    expect(campaignPageSource).toContain('query.get("ref")');
    expect(campaignPageSource).toContain("referralName: form.referralName.trim() || undefined");
    expect(campaignPageSource).toContain("Referido aplicado");
  });

  it("creates a lead-specific Beca 2026 referral link after a successful application", () => {
    expect(campaignPageSource).toContain("/beca2026?ref=${encodeURIComponent(submittedLeadId)}");
    expect(campaignPageSource).toContain("navigator.clipboard.writeText(referralLink)");
    expect(campaignPageSource).toContain("Copiar mi enlace de referencia");
  });

  it("silently accepts a honeypot entry without requiring database access", async () => {
    const caller = appRouter.createCaller(publicContext());
    await expect(caller.becaPioneros.submit({ ...validLead, website: "spam.example" })).resolves.toEqual({ success: true });
  });
});
