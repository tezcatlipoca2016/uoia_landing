import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const applySource = readFileSync(resolve(process.cwd(), "client/src/pages/Apply.tsx"), "utf8");
const contactSource = readFileSync(resolve(process.cwd(), "client/src/pages/Contact.tsx"), "utf8");
const productsSource = readFileSync(resolve(process.cwd(), "server/stripeProducts.ts"), "utf8");
const routerSource = readFileSync(resolve(process.cwd(), "server/routers.ts"), "utf8");

describe("active locations and public pricing", () => {
  it("presents Mérida options in the requested order before scholarship consideration", () => {
    expect(applySource).toContain('AccordionItem value="day-student" className="order-1');
    expect(applySource).toContain('AccordionItem value="residential" className="order-2');
    expect(applySource).toContain('id="scholarships" className="order-3');
    expect(applySource).toContain("MX$15,000");
    expect(applySource).toContain("MX$25,000");
  });

  it("keeps only the active USA network locations in public pricing definitions", () => {
    expect(productsSource).toContain("U.S. campus access (Denver)");
    expect(productsSource).not.toMatch(/dallas/i);
    expect(routerSource).not.toMatch(/dallas/i);
    expect(productsSource).not.toContain("Vienna");
    expect(productsSource).not.toContain("Austria residency");
    expect(routerSource).not.toContain('name: "UK Residency Camp"');
    expect(routerSource).not.toContain('name: "Austria Residency Camp"');
  });

  it("shows the approved Denver five-month program cost in the public location information", () => {
    expect(contactSource).toContain("Denver, Colorado, USA");
    expect(contactSource).toContain("USD $1,500/month · 5-month program");
  });
});
