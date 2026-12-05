import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ language: "en", search: "" }));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: state.language }),
}));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("wouter", () => ({
  useSearch: () => state.search,
  Link: ({ href, children }: { href: string; children: React.ReactNode }) =>
    React.createElement("a", { href }, children),
}));

import PaymentCancel from "../client/src/pages/PaymentCancel";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const cases = [
  {
    language: "en", merchandise: false,
    labels: [
      "Payment Cancelled",
      "No worries — your application is still saved and your spot is still available. You can complete your deposit whenever you are ready.",
      "Your Application is Safe",
      "Your application details have been saved in our system.",
      "Our admissions team will still review your application.",
      "You can return to pay your deposit at any time.",
      "Contact us if you need help with payment or have questions.",
      "Try Payment Again",
    ],
    excluded: "Checkout Cancelled",
  },
  {
    language: "en", merchandise: true,
    labels: [
      "Checkout Cancelled",
      "No payment was completed. Your selected LIOTA × UOIA merchandise remains available whenever you are ready.",
      "Your Cart Is Ready When You Are",
      "No charge was made to your card.",
      "You can return to the shop and select products again at any time.",
      "Contact the academy if you have a question about availability, sizing, delivery, or pickup.",
      "Return to Shop",
    ],
    excluded: "Your Application is Safe",
  },
  {
    language: "es", merchandise: false,
    labels: [
      "Pago cancelado",
      "No te preocupes: tu solicitud sigue guardada y tu lugar continúa disponible. Puedes completar el pago de tu depósito cuando decidas continuar.",
      "Tu solicitud está a salvo",
      "Los datos de tu solicitud se han guardado en nuestro sistema.",
      "Nuestro equipo de admisiones revisará tu solicitud de todas formas.",
      "Puedes regresar a pagar tu depósito en cualquier momento.",
      "Contáctanos si necesitas ayuda con el pago o tienes alguna duda.",
      "Intentar el pago de nuevo",
    ],
    excluded: "Tu carrito está listo",
  },
  {
    language: "es", merchandise: true,
    labels: [
      "Compra cancelada",
      "No se completó ningún pago. Los productos LIOTA × UOIA que seleccionaste siguen disponibles para cuando decidas continuar.",
      "Tu carrito está listo para cuando decidas continuar",
      "No se realizó ningún cargo a tu tarjeta.",
      "Puedes volver a la tienda y seleccionar los productos nuevamente en cualquier momento.",
      "Contacta a la academia si tienes dudas sobre disponibilidad, tallas, entrega o recolección.",
      "Volver a la tienda",
    ],
    excluded: "Tu solicitud está a salvo",
  },
];

function render(language: string, merchandise: boolean) {
  state.language = language;
  state.search = merchandise ? "?type=merch" : "";
  return renderToStaticMarkup(React.createElement(PaymentCancel));
}

describe("PaymentCancel native localization", () => {
  it.each(cases)("renders every $language label for merchandise=$merchandise", ({ language, merchandise, labels, excluded }) => {
    const html = render(language, merchandise);
    for (const label of labels) expect(html).toContain(label);
    expect(html).not.toContain(excluded);

    const commonLabels = language === "es" ? [
      "Contactar a admisiones", "Volver al inicio", "¿Necesitas ayuda? Escríbenos a",
    ] : [
      "Contact Admissions", "Return Home", "Need help? Email us at",
    ];
    for (const label of commonLabels) expect(html).toContain(label);
    const otherLanguageLabels = language === "es" ? [
      "Payment Cancelled", "Checkout Cancelled", "Contact Admissions", "Return Home", "Need help?",
    ] : [
      "Pago cancelado", "Compra cancelada", "Contactar a admisiones", "Volver al inicio", "¿Necesitas ayuda?",
    ];
    for (const label of otherLanguageLabels) expect(html).not.toContain(label);

    expect(html).toContain(`href="${merchandise ? "/merch" : "/apply"}"`);
    expect(html).not.toContain(`href="${merchandise ? "/apply" : "/merch"}"`);
    expect(html).toContain('href="/contact"');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="mailto:info@universaloneacademy.com"');
    expect(html).toContain(">info@universaloneacademy.com</a>");
    if (merchandise) expect(html).toContain("LIOTA × UOIA");
  });

  it("reads shared language on each render and preserves the merchandise query contract", () => {
    expect(render("en", true)).toContain("Checkout Cancelled");
    expect(render("es", true)).toContain("Compra cancelada");
    expect(render("en", true)).toContain("Checkout Cancelled");

    const source = readFileSync(resolve(process.cwd(), "client/src/pages/PaymentCancel.tsx"), "utf8");
    expect(source).toContain('import { useLanguage } from "@/contexts/LanguageContext"');
    expect(source).toContain("const { language } = useLanguage()");
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).toContain('params.get("type") === "merch"');
    expect(source).toContain('const returnPath = isMerchandise ? "/merch" : "/apply"');
    expect(source).not.toMatch(/useState|localStorage|sessionStorage|location\.reload|fetch\(|axios|google\.translate|document\./);
  });
});
