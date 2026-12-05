import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ language: "en", isPending: false }));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: state.language }),
}));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/ui/button", () => ({
  Button: ({ children, variant: _variant, size: _size, ...props }: any) =>
    React.createElement("button", props, children),
}));
vi.mock("wouter", () => ({
  Link: ({ children, ...props }: any) => React.createElement("a", props, children),
}));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    payment: {
      createMerchCheckout: {
        useMutation: () => ({ isPending: state.isPending, mutateAsync: vi.fn() }),
      },
    },
  },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import Merch from "../client/src/pages/Merch";

// The node-only Vitest config uses classic JSX rather than the app's React plugin.
vi.stubGlobal("React", React);
afterAll(() => vi.unstubAllGlobals());

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Merch.tsx"), "utf8");
const images = [
  "liota-black-shirt_372adec6.jpeg",
  "liota-white-shirt_e3e98ab4.jpeg",
  "liota-white-hat_4270b7d3.jpeg",
  "uoia-black-shirt_1682e2fb.jpeg",
  "uoia-white-shirt_8ba59fc2.jpeg",
  "uoia-white-hat_0dac8ce2.jpeg",
  "uoia-black-hat_85ad0907.jpeg",
  "l2-espanol-cover-001_ca9a72e1.png",
  "liota-magic-cover-001_76950735.png",
];
const spanishAlts = [
  "Playera negra con el logo de LIOTA Institute",
  "Playera blanca con el logo de LIOTA Institute",
  "Gorra blanca con el logo de LIOTA Institute",
  "Playera negra con el escudo UOIA Knowledge Seeker",
  "Playera blanca con el escudo UOIA Knowledge Seeker",
  "Gorra blanca con el escudo UOIA Knowledge Seeker",
  "Gorra negra con el escudo UOIA Knowledge Seeker",
  "Libro L2 Español, español como segunda lengua, de Sarah Lopes",
  "Portada del libro de aprendizaje LIOTA Magic para clase de español",
];
const englishAlts = [
  "Black LIOTA Institute logo T-shirt",
  "White LIOTA Institute logo T-shirt",
  "White LIOTA Institute logo cap",
  "Black UOIA Knowledge Seeker crest T-shirt",
  "White UOIA Knowledge Seeker crest T-shirt",
  "White UOIA Knowledge Seeker crest cap",
  "Black UOIA Knowledge Seeker crest cap",
  "L2 Español Spanish as a Second Language book by Sarah Lopes",
  "LIOTA Magic Spanish Class learning book cover",
];

function render(language: "en" | "es") {
  state.language = language;
  return renderToStaticMarkup(React.createElement(Merch));
}

beforeEach(() => {
  state.language = "en";
  state.isPending = false;
});

describe("Merch native English/Spanish localization", () => {
  it("renders existing English catalogue, checkout and accessibility copy", () => {
    const html = render("en");
    for (const label of [
      "OFFICIAL MERCH", "Carry the learning with you.", "Complete collection",
      "T-Shirts", "Caps", "Books", "Your cart", "Add to cart", "Secure checkout",
      "Add items to begin an order.", "Check availability", "Product catalogue",
      "A collection for the community", "Contact the academy",
      "Prices are shown in MXN. The academy will confirm delivery or pickup after payment.",
    ]) expect(html).toContain(label);
    englishAlts.forEach(alt => expect(html).toContain(`alt="${alt}"`));
    spanishAlts.forEach(alt => expect(html).not.toContain(`alt="${alt}"`));
    expect(html).toContain('aria-label="Your cart"');
  });

  it("renders Spanish catalogue, checkout and all nine localized image descriptions", () => {
    const html = render("es");
    for (const label of [
      "PRODUCTOS OFICIALES", "Lleva el aprendizaje contigo.", "Colección completa",
      "Playeras", "Gorras", "Libros", "Tu carrito", "Agregar al carrito",
      "Pagar de forma segura", "Agrega artículos para iniciar un pedido.",
      "Consulta disponibilidad", "Catálogo de productos", "Una colección para la comunidad",
      "Contactar a la academia",
      "Los precios se muestran en MXN. La academia confirmará la entrega o recolección después del pago.",
    ]) expect(html).toContain(label);
    spanishAlts.forEach(alt => expect(html).toContain(`alt="${alt}"`));
    englishAlts.forEach(alt => expect(html).not.toContain(`alt="${alt}"`));
    expect(html).toContain('aria-label="Tu carrito"');
    expect(html).not.toContain("Add to cart");
    expect(html).not.toContain("Secure checkout");
  });

  it("keeps product sources, author, brands, contact links and MXN pricing in both languages", () => {
    for (const language of ["en", "es"] as const) {
      const html = render(language);
      expect(html.match(/<article /g)).toHaveLength(9);
      images.forEach(image => expect(html).toContain(`src="/manus-storage/${image}"`));
      for (const brand of ["LIOTA Institute", "UOIA Knowledge Seeker", "LIOTA Magic", "L2 Español", "Sarah Lopes", "Universal One International Academy"]) {
        expect(html).toContain(brand);
      }
      expect(html.match(/href="\/contact"/g)).toHaveLength(10);
      expect(html.match(/>MX\$250<\/span>/g)).toHaveLength(4);
      expect(html.match(/>MX\$150<\/span>/g)).toHaveLength(3);
      expect(html.match(/>MX\$500<\/span>/g)).toHaveLength(2);
      expect(html).toContain(`9 ${language === "es" ? "artículos" : "items"}`);
    }
  });

  it("localizes the pending checkout state without changing checkout behavior", () => {
    state.isPending = true;
    expect(render("en")).toContain("Preparing secure checkout…");
    expect(render("es")).toContain("Preparando pago seguro…");
    expect(source).toContain("toast.success(copy.redirecting)");
    expect(source).toContain("toast.error(copy.checkoutError)");
    expect(source).toContain("We opened Stripe Checkout in a new tab.");
    expect(source).toContain("Abrimos Stripe Checkout en una pestaña nueva.");
    expect(source).toContain("We could not start checkout. Please try again or contact the academy.");
    expect(source).toContain("No pudimos iniciar el pago. Inténtalo nuevamente o contacta a la academia.");
  });

  it("derives native labels from shared context without resetting the cart or adding translation side effects", () => {
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain("const { language } = useLanguage()");
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).toContain("alt={isSpanish ? product.altEs : product.alt}");
    expect(source).toContain("aria-label={`${copy.remove}: ${isSpanish ? product.titleEs : product.titleEn}`}");
    expect(source).toContain("aria-label={`${copy.addToCart}: ${isSpanish ? product.titleEs : product.titleEn}`}");
    expect(source.match(/useState(?:<[^;]+?>)?\(/g)).toHaveLength(1);
    expect(source).toContain("useState<Record<string, number>>({})");
    expect(source).not.toMatch(/useEffect|localStorage|sessionStorage|document\.|location\.reload|googleTranslate|translate\.google|fetch\(/);
    expect(source).toContain("items: cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity }))");
    expect(source).toContain("origin: window.location.origin");
    expect(source).toContain('window.open(checkoutUrl, "_blank", "noopener,noreferrer")');
    expect(source).toContain("Math.max(0, Math.min(10, (current[productId] || 0) + delta))");
    const ids = [...source.matchAll(/\bid: "([^"]+)"/g)].map(match => match[1]);
    expect(ids).toEqual([
      "liota-black-shirt", "liota-white-shirt", "liota-white-hat",
      "uoia-black-shirt", "uoia-white-shirt", "uoia-white-hat", "uoia-black-hat",
      "l2-espanol-book", "liota-magic-book",
    ]);
  });
});
