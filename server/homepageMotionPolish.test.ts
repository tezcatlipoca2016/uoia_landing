import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollToHomepageAnchor } from "../client/src/hooks/useHomepageMotion";
import type { MouseEvent } from "react";

const hook = readFileSync(resolve("client/src/hooks/useHomepageMotion.ts"), "utf8");
const css = readFileSync(resolve("client/src/index.css"), "utf8");
const home = readFileSync(resolve("client/src/pages/Home.tsx"), "utf8");
const facebook = readFileSync(resolve("client/src/components/ParentRecommendationsCarousel.tsx"), "utf8");
afterEach(() => vi.unstubAllGlobals());
function fixture(reduce = false, detail = 1, extra: Record<string, unknown> = {}) {
  const history = { pushState: vi.fn() };
  vi.stubGlobal("window", { matchMedia: () => ({ matches: reduce }), location: { hash: "" }, history });
  const target = { hasAttribute: vi.fn(() => false), setAttribute: vi.fn(), removeAttribute: vi.fn(), focus: vi.fn(), addEventListener: vi.fn(), scrollIntoView: vi.fn() };
  const event = { detail, button: 0, defaultPrevented: false, preventDefault: vi.fn(), ...extra };
  const anchor = { hash: "#family-voices", target: "", hasAttribute: () => false };
  scrollToHomepageAnchor(event as unknown as MouseEvent<HTMLElement>, anchor as unknown as HTMLAnchorElement, target as unknown as HTMLElement);
  return { target, event, history };
}

describe("homepage motion polish", () => {
  it("smoothly scrolls ordinary pointer anchors, focuses the target without jumping and retains hash history", () => {
    const { target, event, history } = fixture();
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(target.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(target.setAttribute).toHaveBeenCalledWith("tabindex", "-1");
    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(history.pushState).toHaveBeenCalledWith(null, "", "#family-voices");
    const cleanup = target.addEventListener.mock.calls[0][1] as () => void;
    cleanup();
    expect(target.removeAttribute).toHaveBeenCalledWith("tabindex");
  });
  it.each([[false, 0], [true, 1], [true, 0]])("keeps keyboard/reduced-motion anchor navigation instant (%s, %s)", (reduce, detail) => {
    expect(fixture(reduce, detail).target.scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" });
  });
  it.each([{ metaKey: true }, { ctrlKey: true }, { altKey: true }, { shiftKey: true }, { button: 1 }, { defaultPrevented: true }])("preserves modified, non-primary and already-handled link actions %j", extra => {
    const { target, event, history } = fixture(false, 1, extra);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(target.focus).not.toHaveBeenCalled();
    expect(history.pushState).not.toHaveBeenCalled();
  });
  it("enhances only supported offscreen sections, with one-time reveals and complete cleanup", () => {
    expect(hook).toContain('typeof window.IntersectionObserver !== "function"');
    expect(hook).toContain('typeof window.matchMedia !== "function"');
    expect(hook).toContain('section.getBoundingClientRect().top < window.innerHeight');
    expect(hook).toContain('section.dataset.homeReveal === "visible"');
    expect(hook).toContain('observer?.unobserve(section)');
    expect(hook).toContain('sections.forEach(reveal)');
    expect(hook).toContain('main.addEventListener("focusin", onFocus)');
    expect(hook).toContain('window.addEventListener("hashchange", revealHash)');
    expect(hook).toContain('preference.addEventListener("change", setup)');
    expect(hook).toContain('delete section.dataset.homeReveal');
    expect(hook).not.toMatch(/setTimeout|setInterval|requestAnimationFrame|fetch\(/);
    expect(home).toContain('ref={motionRoot}');
    expect(home).toContain('target instanceof HTMLDetailsElement');
    expect(home).toContain('scrollToHomepageAnchor(event, anchor, target)');
  });
  it("gates entrance movement, hover lift and highlights by preference without globally changing scroll behavior", () => {
    expect(css).toContain('.public-home [data-home-reveal] { opacity: 1; transform: none; }');
    expect(css).toContain('[data-home-reveal="pending"] { opacity: 0; transform: translateY(12px); }');
    expect(css).toContain('transition: opacity 260ms cubic-bezier(.23, 1, .32, 1), transform 260ms');
    expect(css).toContain('@media (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
    expect(css).toContain('.facebook-recommendation-card:hover { transform: translateY(-3px); }');
    expect(css).toContain('@media (prefers-reduced-motion: reduce), print');
    expect(css).toContain('.facebook-recommendation-card:focus-within');
    expect(css).toContain('.facebook-recommendation-source::before');
    expect(css).not.toMatch(/scroll-behavior:\s*smooth/);
    expect(facebook).toContain('data-facebook-card');
    expect(facebook).toContain('data-facebook-source');
    expect(facebook).toContain('https://www.facebook.com/universaloneacademy/reviews');
  });
});
