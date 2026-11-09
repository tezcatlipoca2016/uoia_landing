import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const source = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
describe("full enrollment discovery and privacy integration", () => {
  it("links the secure upload step from Admissions and public preparation guidance", () => {
    expect(source("client/src/components/NavBar.tsx")).toContain('href: "/enrollment"');
    expect(source("client/src/components/NavBar.tsx")).toContain('labelEs: "Completar inscripción"');
    expect(source("client/src/components/EnrollmentRequirements.tsx")).toContain('<Link href="/enrollment"');
    expect(source("client/src/pages/Apply.tsx")).toContain('/enrollment?leadId=${encodeURIComponent(leadId)}');
  });
  it("treats the file upload page as private for marketing integrations", () => {
    const app = source("client/src/App.tsx");
    expect(app).toContain('location.startsWith("/enrollment")');
    expect(app).toContain('!isPrivateRoute && <MetaPixel />');
    expect(app).toContain('!isPrivateRoute && !isCampaignRoute');
  });
  it("discloses encrypted storage and the distinction between uploaded and verified documents", () => {
    const policy = source("client/src/pages/PrivacyPolicy.tsx");
    expect(policy).toContain("encrypted before managed storage");
    expect(policy).toContain("se cifran antes de guardarse");
    expect(policy).toContain("does not certify that each record is valid");
    expect(policy).toContain("An initial inquiry does not require uploading");
  });
  it("stores only metadata and hashes in dedicated enrollment tables", () => {
    const schema = source("drizzle/enrollmentSchema.ts");
    expect(schema).toContain('varchar("storageKey"');
    expect(schema).toContain('varchar("contentHash"');
    expect(schema).not.toMatch(/blob\(|binary\(/);
    expect(schema).toContain('"draft", "submitted", "changes_requested", "verified"');
  });
});
