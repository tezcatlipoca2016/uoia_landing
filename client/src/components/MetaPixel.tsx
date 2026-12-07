import { useEffect } from "react";
import { useLocation } from "wouter";
import { isMarketingTelemetryAllowed, MARKETING_TELEMETRY_ENABLED } from "@shared/routePolicy";
import { markMarketingDocument } from "@/lib/marketingPrivacy";

const PRIMARY_META_PIXEL_ID = "1626385908570082";
export const BECA_2026_META_PIXEL_ID = "1717948249906917";
const initializedPixelIds = new Set<string>();
let scriptRequested = false;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...args: unknown[]) => void; push?: (...args: unknown[]) => void };
    _fbq?: unknown;
  }
}

type MetaPixelProps = { pixelId?: string };
/** Explicit safe-loading gate. No third-party telemetry is activated by this release.
 * Re-enabling requires consent and browser-history/popstate network verification.
 */
export function canLoadMarketingPixel(url: string, consent: boolean, enabled: boolean = MARKETING_TELEMETRY_ENABLED): boolean {
  return enabled && consent && isMarketingTelemetryAllowed(url);
}

export default function MetaPixel({ pixelId = PRIMARY_META_PIXEL_ID }: MetaPixelProps) {
  const [location] = useLocation();
  useEffect(() => {
    const url = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    // Consent UX/configuration has not been approved; fail closed, never infer it.
    if (!canLoadMarketingPixel(url, false)) return;
    markMarketingDocument();
    if (!window.fbq) {
      const fbq = function (...args: unknown[]) {
        if (fbq.callMethod) fbq.callMethod(...args);
        else (fbq.queue ??= []).push(args);
      } as NonNullable<Window["fbq"]>;
      fbq.push = (...args: unknown[]) => (fbq.queue ??= []).push(args);
      fbq.loaded = true;
      fbq.version = "2.0";
      window.fbq = fbq;
      window._fbq = fbq;
    }
    if (!scriptRequested) {
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
      scriptRequested = true;
    }
    if (!initializedPixelIds.has(pixelId)) {
      window.fbq("set", "autoConfig", false, pixelId);
      window.fbq("init", pixelId);
      initializedPixelIds.add(pixelId);
    }
    // Never pass page URLs, contact details, arbitrary events or form content.
    window.fbq("trackSingle", pixelId, "PageView");
  }, [location, pixelId]);
  return null;
}
