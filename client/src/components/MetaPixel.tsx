import { useEffect } from "react";
import { useLocation } from "wouter";

const PIXEL_ID = "1626385908570082";
let pixelInitialized = false;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...args: unknown[]) => void; push?: (...args: unknown[]) => void };
    _fbq?: unknown;
  }
}

type FacebookPixel = NonNullable<Window["fbq"]>;

/** Tracks public-page views only. Admin and CMS routes never mount this component. */
export default function MetaPixel() {
  const [location] = useLocation();

  useEffect(() => {
    if (!pixelInitialized) {
      const existingPixel = window.fbq;
      if (!existingPixel) {
        const fbq = function (...args: unknown[]) {
          if (fbq.callMethod) fbq.callMethod(...args);
          else (fbq.queue ??= []).push(args);
        } as FacebookPixel;
        fbq.push = (...args: unknown[]) => (fbq.queue ??= []).push(args);
        fbq.loaded = true;
        fbq.version = "2.0";
        window.fbq = fbq;
        window._fbq = fbq;

        const script = document.createElement("script");
        script.async = true;
        script.src = "https://connect.facebook.net/en_US/fbevents.js";
        document.head.appendChild(script);
      }
      window.fbq?.("init", PIXEL_ID);
      pixelInitialized = true;
    }

    window.fbq?.("track", "PageView");
  }, [location]);

  return null;
}
