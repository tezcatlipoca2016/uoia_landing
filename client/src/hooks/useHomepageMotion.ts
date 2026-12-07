import { useEffect, useRef, type MouseEvent } from "react";

const REVEAL_TARGETS = [
  ":scope > #academic-highlights > section > .container",
  ":scope > #family-voices > section > .container",
  ":scope > section.public-home-section > .container",
].join(", ");

/** Content is visible by default; only supported, offscreen sections are enhanced. */
export function useHomepageMotion() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const main = root.current;
    if (!main || typeof window.IntersectionObserver !== "function" || typeof window.matchMedia !== "function") return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sections = Array.from(main.querySelectorAll<HTMLElement>(REVEAL_TARGETS));
    let observer: IntersectionObserver | undefined;
    const reveal = (section: HTMLElement) => {
      section.dataset.homeReveal = "visible";
      observer?.unobserve(section);
    };
    const revealTarget = (target: Element | null) => {
      if (!target) return;
      for (const section of sections) {
        if (section.contains(target) || target.contains(section)) reveal(section);
      }
    };
    const revealHash = () => {
      try { revealTarget(document.getElementById(decodeURIComponent(window.location.hash.slice(1)))); }
      catch { /* A malformed external hash must never hide content or interrupt the page. */ }
    };
    const onFocus = (event: FocusEvent) => revealTarget(event.target instanceof Element ? event.target : null);
    const setup = () => {
      observer?.disconnect();
      if (preference.matches) { sections.forEach(reveal); return; }
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) reveal(entry.target as HTMLElement);
      }, { threshold: 0, rootMargin: "0px 0px -20px 0px" });
      for (const section of sections) {
        if (section.dataset.homeReveal === "visible") continue;
        if (section.getBoundingClientRect().top < window.innerHeight || section.contains(document.activeElement)) reveal(section);
        else { section.dataset.homeReveal = "pending"; observer.observe(section); }
      }
      revealHash();
    };
    setup();
    main.addEventListener("focusin", onFocus);
    window.addEventListener("hashchange", revealHash);
    preference.addEventListener("change", setup);
    return () => {
      observer?.disconnect();
      main.removeEventListener("focusin", onFocus);
      window.removeEventListener("hashchange", revealHash);
      preference.removeEventListener("change", setup);
      sections.forEach(section => { delete section.dataset.homeReveal; });
    };
  }, []);
  return root;
}

/** Keyboard anchors remain instant; pointer anchors get the native smooth-scroll engine. */
export function scrollToHomepageAnchor(event: MouseEvent<HTMLElement>, anchor: HTMLAnchorElement, target: HTMLElement | null) {
  if (!target || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
  event.preventDefault();
  const temporaryFocus = !target.hasAttribute("tabindex");
  if (temporaryFocus) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  if (temporaryFocus) target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  if (window.location.hash !== anchor.hash) window.history.pushState(null, "", anchor.hash);
  const reduced = typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced || event.detail === 0 ? "instant" : "smooth", block: "start" });
}
