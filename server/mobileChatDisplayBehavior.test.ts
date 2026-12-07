import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CompanyChat from "../client/src/components/CompanyChat";
const fixture = vi.hoisted(() => ({ language: "en", index: 0, states: [] as unknown[], dialog: false, overlay: null as null | "chat" | "navigation", mutate: vi.fn(), claim: vi.fn(), release: vi.fn(), switchLanguage: vi.fn() }));
vi.mock("react", async original => ({ ...await original<typeof import("react")>(), useEffect: vi.fn(), useRef: () => ({ current: null }), useState: (initial: unknown) => { const index = fixture.index++; if (!(index in fixture.states)) fixture.states[index] = initial; return [fixture.states[index], (value: unknown) => { fixture.states[index] = value; }]; } }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: fixture.language, switchLanguage: fixture.switchLanguage }) }));
vi.mock("@/lib/publicUiOverlays", () => ({ usePublicOverlay: () => fixture.overlay, usePublicDialogOpen: () => fixture.dialog, claimPublicOverlay: fixture.claim, releasePublicOverlay: fixture.release }));
vi.mock("@/lib/trpc", () => ({ trpc: { companyChat: { ask: { useMutation: () => ({ isPending: false, mutate: fixture.mutate }) } } } }));
beforeEach(() => { fixture.language = "en"; fixture.states = []; fixture.index = 0; fixture.overlay = null; fixture.dialog = false; vi.clearAllMocks(); vi.stubGlobal("React", React); });
afterEach(() => vi.unstubAllGlobals());
function tree() { fixture.index = 0; return CompanyChat(); }
function find(node: React.ReactNode, predicate: (props: Record<string, unknown>, type: unknown) => boolean): React.ReactElement<Record<string, any>> | undefined {
  if (!React.isValidElement(node)) return;
  const element = node as React.ReactElement<Record<string, any>>;
  if (predicate(element.props, element.type)) return element;
  for (const child of React.Children.toArray(element.props.children)) { const found = find(child, predicate); if (found) return found; }
}
describe("user-initiated public chat display", () => {
  it.each([["en", "Open UOIA Guide chat"], ["es", "Abrir chat de Guía UOIA"]])("initial %s render is only one compact launcher, never a welcome panel or request", (language, label) => {
    fixture.language = language; fixture.index = 0;
    const html = renderToStaticMarkup(React.createElement(CompanyChat));
    expect(html).toContain(`aria-label="${label}"`); expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('role="region"'); expect(html).not.toContain("New: ESL"); expect(html).not.toContain("Nuevo: Programa");
    expect(html.match(/<button/g)).toHaveLength(1); expect(fixture.mutate).not.toHaveBeenCalled();
  });
  it("opens only from the launcher, claims one overlay slot, and defers rich content behind Suspense", () => {
    const launcher = find(tree(), props => props["aria-controls"] === "uoia-guide-panel")!;
    launcher.props.onClick(); expect(fixture.claim).toHaveBeenCalledWith("chat", expect.any(Function));
    const opened = tree(); const region = find(opened, props => props.role === "region")!;
    expect(region.props["aria-labelledby"]).toBe("uoia-guide-title"); expect(region.props.tabIndex).toBe(-1);
    expect(find(opened, (_props, type) => type === React.Suspense)).toBeTruthy();
    expect(fixture.mutate).not.toHaveBeenCalled();
    region.props.onKeyDown({ key: "Escape", stopPropagation: vi.fn() });
    expect(fixture.release).toHaveBeenCalledWith("chat"); expect(find(tree(), props => props.role === "region")).toBeUndefined();
  });
  it.each(["menu", "dialog"])("suppresses both panel and launcher while a %s is open", type => {
    fixture.states[0] = true; if (type === "menu") fixture.overlay = "navigation"; else fixture.dialog = true;
    expect(tree()).toBeNull(); expect(fixture.mutate).not.toHaveBeenCalled();
  });
  it("keeps voluntary tour values and message history unchanged through language switching and minimization", () => {
    fixture.states = [true, [{ role: "user", content: "I would like a tour" }], "family@example.test", "2027-02-20", "10:30"];
    let current = tree(); expect(find(current, props => props.type === "email")?.props.value).toBe("family@example.test");
    find(current, props => props["aria-label"] === "Switch to Spanish")!.props.onClick(); expect(fixture.switchLanguage).toHaveBeenCalledWith("es");
    fixture.language = "es"; current = tree();
    for (const [type, value] of [["email", "family@example.test"], ["date", "2027-02-20"], ["time", "10:30"]]) expect(find(current, props => props.type === type)?.props.value).toBe(value);
    find(current, props => props["aria-controls"] === "uoia-guide-panel")!.props.onClick();
    expect(fixture.states.slice(1)).toEqual([[{ role: "user", content: "I would like a tour" }], "family@example.test", "2027-02-20", "10:30"]);
    expect(fixture.mutate).not.toHaveBeenCalled();
  });
});
