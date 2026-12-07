import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NewsletterPopup, { InlineNewsletter } from "../client/src/components/NewsletterPopup";
const fixture = vi.hoisted(() => ({ language: "en", pending: false, index: 0, states: [] as unknown[], options: {} as { onSuccess: () => void; onError: () => void }, mutate: vi.fn(), stored: vi.fn() }));
vi.mock("react", async original => ({ ...await original<typeof import("react")>(), useId: () => "newsletter-test", useState: (initial: unknown) => { const index = fixture.index++; if (!(index in fixture.states)) fixture.states[index] = initial; return [fixture.states[index], (value: unknown) => { fixture.states[index] = value; }]; } }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: fixture.language }) }));
vi.mock("@/lib/optionalBrowserStorage", () => ({ writeOptionalStorage: fixture.stored }));
vi.mock("@/lib/trpc", () => ({ trpc: { newsletter: { subscribe: { useMutation: (options: typeof fixture.options) => { fixture.options = options; return { isPending: fixture.pending, mutate: fixture.mutate }; } } } } }));
beforeEach(() => { fixture.language = "en"; fixture.pending = false; fixture.states = []; fixture.index = 0; vi.clearAllMocks(); vi.stubGlobal("React", React); });
afterEach(() => vi.unstubAllGlobals());
function tree() { fixture.index = 0; return InlineNewsletter(); }
function html() { fixture.index = 0; return renderToStaticMarkup(React.createElement(InlineNewsletter)); }
function find(node: React.ReactNode, predicate: (props: Record<string, unknown>, type: unknown) => boolean): React.ReactElement<Record<string, any>> | undefined {
  if (!React.isValidElement(node)) return;
  const element = node as React.ReactElement<Record<string, any>>;
  if (predicate(element.props, element.type)) return element;
  for (const child of React.Children.toArray(element.props.children)) { const found = find(child, predicate); if (found) return found; }
}

describe("inline newsletter native behavior", () => {
  it("makes the legacy global mount inert, with no subscriptions or timed modal", () => {
    expect(renderToStaticMarkup(React.createElement(NewsletterPopup))).toBe("");
    expect(fixture.mutate).not.toHaveBeenCalled();
  });
  it.each([["en", "Stay in the loop with UOIA", "Email address", "Subscribe"], ["es", "Mantente al día con UOIA", "Correo electrónico", "Suscribirme"]])("renders labelled optional inline copy in %s", (language, title, label, action) => {
    fixture.language = language; const markup = html();
    for (const copy of [title, label, action]) expect(markup).toContain(copy);
    expect(markup).toContain('for="newsletter-test"'); expect(markup).toContain('id="newsletter-test"');
    expect(markup).toContain('autoComplete="email"'); expect(markup).not.toMatch(/role="dialog"|fixed|backdrop/);
    expect(fixture.mutate).not.toHaveBeenCalled();
  });
  it("preserves raw email through EN→ES→EN and sends only on explicit submit", () => {
    const input = find(tree(), props => props.type === "email")!;
    input.props.onChange({ target: { value: "  Family+native@example.test  " } });
    fixture.language = "es"; expect(html()).toContain('value="  Family+native@example.test  "');
    fixture.language = "en"; expect(html()).toContain('value="  Family+native@example.test  "');
    expect(fixture.mutate).not.toHaveBeenCalled();
    const form = find(tree(), (_props, type) => type === "form")!; const preventDefault = vi.fn();
    form.props.onSubmit({ preventDefault }); expect(preventDefault).toHaveBeenCalledOnce();
    expect(fixture.mutate).toHaveBeenCalledOnce(); expect(fixture.mutate).toHaveBeenCalledWith({ email: "Family+native@example.test" });
  });
  it("blocks empty and duplicate in-flight submissions", () => {
    find(tree(), (_props, type) => type === "form")!.props.onSubmit({ preventDefault: vi.fn() });
    fixture.states[0] = "family@example.test"; fixture.pending = true;
    find(tree(), (_props, type) => type === "form")!.props.onSubmit({ preventDefault: vi.fn() });
    expect(fixture.mutate).not.toHaveBeenCalled(); expect(html()).toContain("disabled");
  });
  it.each([["en", "Subscribing…", "Thank you for subscribing", "We could not subscribe you"], ["es", "Suscribiendo…", "Gracias por suscribirte", "No fue posible suscribirte"]])("localizes pending, safe errors and success in %s", (language, pending, success, error) => {
    fixture.language = language; fixture.pending = true; expect(html()).toContain(pending);
    fixture.pending = false; fixture.options.onError(); expect(html()).toContain(error); expect(html()).toContain('role="alert"');
    fixture.options.onSuccess(); expect(html()).toContain(success); expect(html()).toContain('role="status"'); expect(html()).not.toContain('type="email"');
    expect(fixture.stored).toHaveBeenCalledWith("uoia_newsletter_dismissed", "subscribed");
  });
});
