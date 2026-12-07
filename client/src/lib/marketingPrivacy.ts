import { cleanLegacyBookingUrl } from "@shared/chatTour";
import { isMarketingTelemetryAllowed } from "@shared/routePolicy";

let marketingDocument = false;
let installed = false;
export function markMarketingDocument(): void { marketingDocument = true; }
export function needsCleanDocument(target: string, hasMarketing = marketingDocument): boolean {
  return hasMarketing && !isMarketingTelemetryAllowed(target);
}

/** Install before React/API initialization. No script can be reliably unloaded;
 * if explicitly enabled later, leave its entire document before a sensitive URL
 * becomes visible to it. Default telemetry remains disabled.
 */
export function installMarketingPrivacyBoundary(): void {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const clean = cleanLegacyBookingUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`);
  if (clean) window.history.replaceState(null, "", clean);
  const targetUrl = (target: string | URL | null | undefined) => new URL(target == null ? window.location.href : String(target), window.location.href);
  for (const method of ["pushState", "replaceState"] as const) {
    const original = window.history[method].bind(window.history);
    window.history[method] = (data: unknown, unused: string, target?: string | URL | null) => {
      const url = targetUrl(target);
      if (url.origin === window.location.origin && needsCleanDocument(`${url.pathname}${url.search}${url.hash}`)) {
        // Do not call pushState first: marketing must never observe a private URL.
        window.location.replace(url.href);
        return;
      }
      return original(data, unused, target);
    };
  }
  window.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
    if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
    const url = targetUrl(anchor.href);
    if (url.origin === window.location.origin && needsCleanDocument(`${url.pathname}${url.search}${url.hash}`)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      window.location.assign(url.href);
    }
  }, true);
  // popstate cannot be prevented before the URL changes. Avoid enabling any
  // marketing library in a document whose browser history can include private
  // activity: rollout is intentionally disabled pending real-browser review.
  window.addEventListener("popstate", () => {
    if (needsCleanDocument(`${window.location.pathname}${window.location.search}${window.location.hash}`)) window.location.reload();
  }, true);
}
