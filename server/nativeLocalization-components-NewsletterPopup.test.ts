import { readFileSync } from "node:fs";
import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NewsletterPopup from "../client/src/components/NewsletterPopup";

const fixture = vi.hoisted(() => ({
  language: "en",
  submitted: false,
  pending: false,
  stateIndex: 0,
  onError: undefined as undefined | ((err: { message?: string }) => void),
  toastError: vi.fn(),
  mutate: vi.fn(),
}));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: fixture.language }),
}));

// SSR does not run the 25-second visibility effect. Expose the popup and its
// success state without timers, browser globals, or network requests.
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => {
      const index = fixture.stateIndex++;
      return [index === 0 ? true : index === 2 ? fixture.submitted : initial, vi.fn()];
    },
  };
});

vi.mock("@/lib/trpc", () => ({
  trpc: {
    newsletter: {
      subscribe: {
        useMutation: (options: { onError: (err: { message?: string }) => void }) => {
          fixture.onError = options.onError;
          return { isPending: fixture.pending, mutate: fixture.mutate };
        },
      },
    },
  },
}));

vi.mock("sonner", () => ({ toast: { error: fixture.toastError } }));

function renderPopup() {
  fixture.stateIndex = 0;
  return renderToStaticMarkup(createElement(NewsletterPopup));
}

beforeEach(() => {
  fixture.language = "en";
  fixture.submitted = false;
  fixture.pending = false;
  vi.clearAllMocks();
  vi.stubGlobal("React", React);
});

afterEach(() => vi.unstubAllGlobals());

describe("NewsletterPopup native localization", () => {
  it("renders the existing English invitation and accessible controls", () => {
    const html = renderPopup();
    for (const label of [
      "Stay in the Loop",
      "Join the UOIA Community",
      "Get updates on admissions, scholarships, STEAM events, and campus news delivered straight to your inbox.",
      'aria-label="Close"',
      'placeholder="Enter your email address"',
      'aria-label="Email address"',
      "Subscribe Now",
      "No spam, ever. Unsubscribe at any time.",
    ]) expect(html).toContain(label);
    expect(html).not.toContain("Únete a la comunidad UOIA");
  });

  it("uses shared Spanish selection for all invitation text and controls", () => {
    fixture.language = "es";
    const html = renderPopup();
    for (const label of [
      "Mantente al día",
      "Únete a la comunidad UOIA",
      "Recibe información sobre admisiones, becas, eventos STEAM y noticias del campus directamente en tu correo.",
      'aria-label="Cerrar"',
      'placeholder="Ingresa tu correo electrónico"',
      'aria-label="Correo electrónico"',
      "Suscríbete ahora",
      "Sin spam, nunca. Puedes cancelar tu suscripción en cualquier momento.",
    ]) expect(html).toContain(label);
    expect(html).not.toContain("Join the UOIA Community");
    expect(html).not.toContain("Subscribe Now");
  });

  it.each([
    ["en", "Subscribing..."],
    ["es", "Suscribiendo..."],
  ])("localizes the disabled pending state in %s", (language, label) => {
    fixture.language = language;
    fixture.pending = true;
    const html = renderPopup();
    expect(html).toContain(label);
    expect(html).toContain("disabled");
  });

  it.each([
    ["en", "You&#x27;re In!", "Welcome to the UOIA community. Check your inbox for a confirmation and your first update soon.", "Continue Exploring"],
    ["es", "¡Ya estás en la comunidad!", "Te damos la bienvenida a la comunidad UOIA. Revisa tu correo: pronto recibirás una confirmación y las primeras novedades.", "Seguir explorando"],
  ])("localizes confirmation and continuation in %s", (language, title, message, action) => {
    fixture.language = language;
    fixture.submitted = true;
    const html = renderPopup();
    expect(html).toContain(title);
    expect(html).toContain(message);
    expect(html).toContain(action);
    expect(html).not.toContain('type="email"');
  });

  it.each([
    ["en", "Something went wrong. Please try again."],
    ["es", "Ocurrió un error. Inténtalo de nuevo."],
  ])("localizes only the static error fallback in %s", (language, fallback) => {
    fixture.language = language;
    renderPopup();
    fixture.onError?.({});
    expect(fixture.toastError).toHaveBeenLastCalledWith(fallback);
    fixture.onError?.({ message: "Original server response" });
    expect(fixture.toastError).toHaveBeenLastCalledWith("Original server response");
  });

  it("preserves timer, dismissal storage, and untranslated email mutation contract", () => {
    const source = readFileSync(new URL("../client/src/components/NewsletterPopup.tsx", import.meta.url), "utf8");
    expect(source).toContain('const { language } = useLanguage();');
    expect(source).toContain('const isSpanish = language === "es";');
    expect(source).toContain('const STORAGE_KEY = "uoia_newsletter_dismissed";');
    expect(source).toContain("const DELAY_MS = 25000;");
    expect(source).toContain('writeOptionalStorage(STORAGE_KEY, "subscribed");');
    expect(source).toContain('writeOptionalStorage(STORAGE_KEY, "dismissed");');
    expect(source).toContain('readOptionalStorage(STORAGE_KEY)');
    expect(source).toContain("subscribeMutation.mutate({ email: email.trim() });");
    expect(source).toContain("onChange={(e) => setEmail(e.target.value)}");
    expect(source).not.toMatch(/googleTranslate|translate\.google|location\.reload|fetch\(/);
  });
});
