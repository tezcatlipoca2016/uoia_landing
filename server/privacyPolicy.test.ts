import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const appSource = readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8");
const footerSource = readFileSync(resolve(process.cwd(), "client/src/components/Footer.tsx"), "utf8");
const policySource = readFileSync(resolve(process.cwd(), "client/src/pages/PrivacyPolicy.tsx"), "utf8");

describe("public privacy policy", () => {
  it("provides a public /privacy route and footer link", () => {
    expect(appSource).toMatch(/const PrivacyPolicy = lazy\(\(\) => import\(["']\.\/pages\/PrivacyPolicy["']\)\)/);
    expect(appSource).toContain('<Route path={"/privacy"} component={PrivacyPolicy} />');
    expect(footerSource).toContain('<a href="/privacy"');
  });

  it("explains family data collection, Meta measurement, children, and requests in English and Spanish", () => {
    expect(policySource).toContain("Meta Pixel");
    expect(policySource).toContain("Children's information");
    expect(policySource).toContain("Información de menores");
    expect(policySource).toContain("admissions@universaloneacademy.com");
    expect(policySource).toContain("No vendemos información personal");
    expect(policySource).toContain("We do not sell personal information");
  });

  it("publishes the bilingual giveaway terms, runner-up offer, and strict 72-hour window", () => {
    expect(policySource).toContain('id="giveaway-terms"');
    expect(policySource).toContain("one (1) full scholarship");
    expect(policySource).toContain("setenta y dos (72) horas naturales");
    expect(policySource).toContain("not sponsored, endorsed, administered by, or associated with Meta");
    expect(policySource).toContain("No está patrocinada, avalada, administrada ni asociada con Meta");
  });
});
