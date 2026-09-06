import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const merchSource = readFileSync(resolve(process.cwd(), "client/src/pages/Merch.tsx"), "utf8");
const appSource = readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8");
const navSource = readFileSync(resolve(process.cwd(), "client/src/components/NavBar.tsx"), "utf8");

describe("LIOTA × UOIA merchandise catalogue", () => {
  it("registers a public merchandise page and a navigation entry", () => {
    expect(appSource).toContain('import Merch from "./pages/Merch"');
    expect(appSource).toContain('<Route path={"/merch"} component={Merch} />');
    expect(navSource).toContain("LIOTA × UOIA Merch");
    expect(navSource).toContain('href: "/merch"');
  });

  it("shows all supplied LIOTA and UOIA items with the requested Mexican-peso pricing", () => {
    expect(merchSource).toContain("liota-black-shirt_372adec6.jpeg");
    expect(merchSource).toContain("liota-white-shirt_e3e98ab4.jpeg");
    expect(merchSource).toContain("liota-white-hat_4270b7d3.jpeg");
    expect(merchSource).toContain("uoia-black-shirt_1682e2fb.jpeg");
    expect(merchSource).toContain("uoia-white-shirt_8ba59fc2.jpeg");
    expect(merchSource).toContain("uoia-white-hat_0dac8ce2.jpeg");
    expect(merchSource).toContain("uoia-black-hat_85ad0907.jpeg");
    expect(merchSource.match(/price: 250/g)).toHaveLength(4);
    expect(merchSource.match(/price: 150/g)).toHaveLength(3);
    expect(merchSource).toContain('product.kind === "shirt"');
    expect(merchSource).toContain('product.kind === "hat"');
  });

  it("supports English and Spanish catalogue content, fully frames products, and sends inquiries to Contact without checkout", () => {
    expect(merchSource).toContain('const isSpanish = language === "es"');
    expect(merchSource).toContain("Carry the learning with you.");
    expect(merchSource).toContain("Lleva el aprendizaje contigo.");
    expect(merchSource).toContain('className="h-full w-full object-contain');
    expect(merchSource).toContain('Link href="/contact"');
    expect(merchSource).toContain("Check availability");
    expect(merchSource).toContain("Consulta disponibilidad");
    expect(merchSource).not.toContain("checkout");
  });
});
