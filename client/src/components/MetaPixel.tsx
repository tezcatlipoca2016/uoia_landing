import { useEffect } from "react";
import { useLocation } from "wouter";

/** Default public-site pixel retained for the wider Universal One website. */
const PRIMARY_META_PIXEL_ID = "1626385908570082";
/** Dedicated pixel provided for the Beca 2026 Meta campaign landing page. */
export const BECA_2026_META_PIXEL_ID = "1717948249906917";

const initializedPixelIds = new Set<string>();
let scriptRequested = false;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      callMethod?: (...args: unknown[]) => void;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: unknown;
  }
}

type FacebookPixel = NonNullable<Window["fbq"]>;

function ensureFacebookPixelLibrary() {
  if (window.fbq) return;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else (fbq.queue ??= []).push(args);
  } as FacebookPixel;

  fbq.push = (...args: unknown[]) => (fbq.queue ??= []).push(args);
  fbq.loaded = true;
  fbq.version = "2.0";
  window.fbq = fbq;
  window._fbq = fbq;

  if (!scriptRequested) {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
    scriptRequested = true;
  }
}

type MetaPixelProps = {
  /** Use a separate ID when a campaign needs page-scoped measurement. */
  pixelId?: string;
};

/**
 * Tracks a single Meta Pixel ID at a time. `trackSingle` prevents a campaign
 * pixel from receiving views from other routes after a visitor leaves its page.
 * Admin and CMS routes never mount this component.
 */
export default function MetaPixel({ pixelId = PRIMARY_META_PIXEL_ID }: MetaPixelProps) {
  const [location] = useLocation();

  useEffect(() => {
    ensureFacebookPixelLibrary();

    if (!initializedPixelIds.has(pixelId)) {
      window.fbq?.("init", pixelId);
      initializedPixelIds.add(pixelId);
    }

    window.fbq?.("trackSingle", pixelId, "PageView");
  }, [location, pixelId]);

  return null;
}
