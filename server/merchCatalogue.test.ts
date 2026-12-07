import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const merchSource = readFileSync(resolve(process.cwd(), "client/src/pages/Merch.tsx"), "utf8");
const appSource = readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8");
const navSource = readFileSync(resolve(process.cwd(), "client/src/components/NavBar.tsx"), "utf8");

describe("LIOTA × UOIA merchandise catalogue", () => {
  it("registers a public merchandise page and a navigation entry", () => {
    expect(appSource).toMatch(/const Merch = lazy\(\(\) => import\(["']\.\/pages\/Merch["']\)\)/);
    expect(appSource).toContain('<Route path={"/merch"} component={Merch} />');
    expect(navSource).toContain("LIOTA × UOIA Merch");
    expect(navSource).toContain('href: "/merch"');
  });

  it("shows all supplied LIOTA and UOIA items, including both books, with the requested Mexican-peso pricing", () => {
    expect(merchSource).toContain("liota-black-shirt_372adec6.jpeg");
    expect(merchSource).toContain("liota-white-shirt_e3e98ab4.jpeg");
    expect(merchSource).toContain("liota-white-hat_4270b7d3.jpeg");
    expect(merchSource).toContain("uoia-black-shirt_1682e2fb.jpeg");
    expect(merchSource).toContain("uoia-white-shirt_8ba59fc2.jpeg");
    expect(merchSource).toContain("uoia-white-hat_0dac8ce2.jpeg");
    expect(merchSource).toContain("uoia-black-hat_85ad0907.jpeg");
    expect(merchSource).toContain("l2-espanol-cover-001_ca9a72e1.png");
    expect(merchSource).toContain("liota-magic-cover-001_76950735.png");
    expect(merchSource.match(/price: 250/g)).toHaveLength(4);
    expect(merchSource.match(/price: 150/g)).toHaveLength(3);
    expect(merchSource.match(/price: 500/g)).toHaveLength(2);
    expect(merchSource).toContain('product.kind === "shirt"');
    expect(merchSource).toContain('product.kind === "hat"');
    expect(merchSource).toContain("copy.books");
    expect(merchSource).toContain('kind: "book"');
    expect(merchSource).toContain('className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map(renderProduct)}</div>');
    expect(merchSource).toContain('9 {isSpanish ? "artículos" : "items"}');
  });

  it("supports English and Spanish catalogue content, fully frames products, and retains availability inquiries", () => {
    expect(merchSource).toContain('const isSpanish = language === "es"');
    expect(merchSource).toContain("Carry the learning with you.");
    expect(merchSource).toContain("Lleva el aprendizaje contigo.");
    expect(merchSource).toContain("L2 Español — Spanish as a Second Language");
    expect(merchSource).toContain("LIOTA Magic — Spanish Class");
    expect(merchSource).toContain('className="h-full w-full object-contain');
    expect(merchSource).toContain('Link href="/contact"');
    expect(merchSource).toContain("Check availability");
    expect(merchSource).toContain("Consulta disponibilidad");
    expect(merchSource).toContain('Link href="/contact"');
  });
});
