import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { AIChatBoxProps, Message } from "../client/src/components/AIChatBox";

// Controlled component state exposes normally client-only widget views to SSR.
// Effects remain real, so rendering never reads or writes browser storage.
const runtime = vi.hoisted(() => ({
  language: "en" as "en" | "es",
  states: [] as unknown[],
  cursor: 0,
  pending: false,
  switchLanguage: vi.fn(),
  mutate: vi.fn(),
  buttons: [] as Array<{ "aria-label"?: string; onClick?: () => void }>,
  chatProps: undefined as AIChatBoxProps | undefined,
}));
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => {
      const index = runtime.cursor++;
      const value = index < runtime.states.length ? runtime.states[index] : initial;
      return [value, (next: unknown) => {
        runtime.states[index] = typeof next === "function" ? next(runtime.states[index]) : next;
      }];
    },
  };
});
vi.mock("../client/src/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: runtime.language, switchLanguage: runtime.switchLanguage }),
}));
vi.mock("../client/src/lib/trpc", () => ({
  trpc: { companyChat: { ask: { useMutation: () => ({ isPending: runtime.pending, mutate: runtime.mutate }) } } },
}));
vi.mock("../client/src/components/ui/button", () => ({
  Button: ({ children, variant, size, ...props }: any) => {
    runtime.buttons.push(props);
    return React.createElement("button", props, children);
  },
}));
vi.mock("../client/src/components/AIChatBox", () => ({
  AIChatBox: (props: AIChatBoxProps) => {
    runtime.chatProps = props;
    return React.createElement("div", null,
      React.createElement("textarea", { placeholder: props.placeholder }),
      props.messages.length === 0 ? React.createElement("p", null, props.emptyStateMessage) : null,
      props.messages.length === 0 ? props.suggestedPrompts?.map((prompt) => React.createElement("p", { key: prompt }, prompt)) : null,
      props.isLoading ? React.createElement("p", { role: "status" }, props.typingLabel) : null,
      props.messages.map((message, index) => React.createElement("p", { key: index }, message.content)),
    );
  },
}));
import CompanyChat from "../client/src/components/CompanyChat";

const source = readFileSync(new URL("../client/src/components/CompanyChat.tsx", import.meta.url), "utf8");
const render = () => {
  runtime.cursor = 0;
  runtime.buttons = [];
  return renderToStaticMarkup(React.createElement(CompanyChat));
};
const setView = ({ open = false, messages = [] as Message[], welcome = false, hidden = false } = {}) => {
  runtime.states = [open, messages, "family@example.com", "2026-12-14", "10:30", welcome, hidden];
};
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => {
  runtime.language = "en";
  runtime.pending = false;
  runtime.chatProps = undefined;
  runtime.switchLanguage.mockReset();
  runtime.mutate.mockReset();
  setView();
});

describe("CompanyChat native EN/ES localization", () => {
  it.each(["en", "es"] as const)("renders launcher and restore controls in %s", (language) => {
    runtime.language = language;
    const html = render();
    expect(html).toContain(language === "es" ? "Pregunta a UOIA" : "Ask UOIA");
    expect(html).toContain(language === "es" ? "Abrir chat de Guía UOIA" : "Open UOIA Guide chat");
    setView({ hidden: true });
    expect(render()).toContain(language === "es" ? "Mostrar Guía UOIA" : "Show UOIA Guide");
  });

  it.each(["en", "es"] as const)("renders program announcement and original facts in %s", (language) => {
    runtime.language = language;
    setView({ welcome: true });
    const html = render();
    for (const label of language === "es"
      ? ["Nuevo: Programa Internacional de ESL y STEAM", "cinco meses", "entrenadores en Mérida", "EE. UU.", "sujeta a elegibilidad", "Conoce el programa", "Solicitar admisión", "Cerrar anuncio del programa"]
      : ["New: ESL &amp; STEAM International Program", "five months", "coach training in Mérida", "eligibility-gated U.S. residency", "Ask about the program", "Apply Now", "Dismiss program announcement"]) {
      expect(html).toContain(label);
    }
    expect(html).toContain('href="/apply"');
  });

  it.each(["en", "es"] as const)("renders native empty-state prompts and typing text in %s", (language) => {
    runtime.language = language;
    runtime.pending = true;
    setView({ open: true });
    const html = render();
    for (const label of language === "es"
      ? ["Guía UOIA", "Programas, visitas, admisiones y LIOTA", "Solo información pública general.", "Pregunta sobre UOIA...", "¿Cómo puede ayudarte UOIA hoy?", "La Guía UOIA está escribiendo", "¿Cómo solicito admisión?", "Programa Políglota de LIOTA", "Cambiar a inglés", "Minimizar y ocultar Guía UOIA"]
      : ["Ask UOIA Guide", "Programs, visits, admissions &amp; LIOTA", "General public information only.", "Ask about UOIA...", "How can UOIA help you today?", "UOIA Guide is typing", "How do I apply?", "LIOTA Polyglot Program", "Switch to Spanish", "Minimize and hide UOIA Guide"]) {
      expect(html).toContain(label);
    }
    expect(runtime.chatProps?.suggestedPrompts).toHaveLength(6);
    expect(runtime.chatProps?.suggestedPrompts).toContain(language === "es" ? "Muéstrame testimonios de familias." : "Show me parent testimonials.");
  });

  it.each(["en", "es"] as const)("localizes visit labels in %s without changing booking values or messages", (language) => {
    runtime.language = language;
    const messages: Message[] = [
      { role: "user", content: "Campus visit: private family message, María 123." },
      { role: "assistant", content: "Original private reply: unchanged." },
    ];
    setView({ open: true, messages });
    const html = render();
    for (const label of language === "es"
      ? ["¿Listo para solicitar una visita?", "prellenar el formulario de reserva", "Correo electrónico para reservar la visita", "Fecha preferida de visita", "Hora preferida de visita", "Continuar a la reserva de visita", "expedientes privados de estudiantes ni del personal"]
      : ["Ready to request a visit?", "only prefill the booking form", "Email for visit booking", "Preferred visit date", "Preferred visit time", "Continue to Visit Booking", "private student or staff records"]) {
      expect(html).toContain(label);
    }
    for (const message of messages) expect(html).toContain(message.content);
    expect(runtime.chatProps?.messages).toBe(messages);
    expect(html).toContain('value="family@example.com"');
    expect(html).toContain('value="2026-12-14"');
    expect(html).toContain('value="10:30"');
    expect(html).toContain('placeholder="you@example.com"');
  });

  it("switches through the shared context without resetting chat or booking state", () => {
    const messages: Message[] = [{ role: "user", content: "Keep my campus visit message in its original language." }];
    setView({ open: true, messages });
    render();
    const statesBeforeSwitch = [...runtime.states];
    runtime.buttons.find((button) => button["aria-label"] === "Switch to Spanish")?.onClick?.();
    expect(runtime.switchLanguage).toHaveBeenCalledWith("es");
    expect(runtime.states).toEqual(statesBeforeSwitch);
    runtime.language = "es";
    expect(render()).toContain("Continuar a la reserva de visita");
    expect(runtime.chatProps?.messages).toBe(messages);
    expect(runtime.states).toEqual(statesBeforeSwitch);
    runtime.buttons.find((button) => button["aria-label"] === "Cambiar a inglés")?.onClick?.();
    expect(runtime.switchLanguage).toHaveBeenLastCalledWith("en");
  });

  it("preserves user text and the existing bounded mutation payload", () => {
    runtime.language = "es";
    const messages: Message[] = [{ role: "assistant", content: "Existing English reply." }];
    setView({ open: true, messages });
    render();
    runtime.chatProps?.onSendMessage("My private message stays exactly as typed: Luis 123.");
    expect(runtime.mutate).toHaveBeenCalledWith({ language: "es", messages: [
      ...messages,
      { role: "user", content: "My private message stays exactly as typed: Luis 123." },
    ] });
  });

  it("keeps native context, original data flow, existing storage keys, and booking links", () => {
    expect(source).toContain('from "@/contexts/LanguageContext"');
    expect(source).toContain('const isSpanish = language === "es"');
    expect(source).toContain("const copy = isSpanish ? CHAT_COPY.es : CHAT_COPY.en");
    expect(source).toContain("content: answer");
    expect(source).toContain("messages: nextMessages.slice(-8).map");
    expect(source).toContain("window.location.href = buildTourBookingUrl({ email: normalizedEmail, date: tourDate, time: tourTime })");
    expect(source).toContain("uoia-guide-esl-welcome-dismissed-${chatLanguage}");
    expect(source).toContain("[Contact UOIA](/contact)");
    expect(source).toContain("[Contacta a UOIA](/contact)");
    expect(source).not.toMatch(/setMessages\(\[\]\)|\[chatLanguage, setChatLanguage\]|key=\{(?:language|chatLanguage)\}|location\.reload|translate\.google|createElement\(["']script|fetch\(/);
  });
});
