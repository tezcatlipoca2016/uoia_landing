import type { Express } from "express";

/** Owner-requested temporary withdrawal; archived content remains recoverable. */
export const GAP_YEAR_OFFLINE_PATH = /^\/gap-year(?:-program)?\/?$/i;

export const GAP_YEAR_OFFLINE_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Page temporarily unavailable | Universal One</title>
<style>body{margin:0;background:#f8f5ec;color:#063f32;font:17px/1.7 Arial,sans-serif}main{max-width:640px;margin:12vh auto;padding:32px}h1{font-size:36px;line-height:1.2}a{display:inline-block;padding:12px 20px;margin:16px 8px 0 0;background:#065f46;color:white;border-radius:12px;text-decoration:none}a:focus-visible{outline:3px solid #0891b2;outline-offset:4px}.brand{font-size:13px;font-weight:bold;letter-spacing:.08em}.es{margin-top:28px;border-top:1px solid #cad9d1;padding-top:20px}</style></head>
<body><main><p class="brand">UNIVERSAL ONE INTERNATIONAL ACADEMY</p><h1>Page temporarily unavailable</h1><p>This page is offline until further notice.</p><section class="es" lang="es"><h2>Página temporalmente no disponible</h2><p>Esta página está fuera de línea hasta nuevo aviso.</p></section><nav aria-label="Website links"><a href="/">Academy home / Inicio</a><a href="/contact">Contact / Contacto</a></nav></main></body></html>`;

export function registerGapYearOffline(app: Express) {
  // Registered before both the development and production SPA fallbacks.
  // Express automatically handles HEAD for GET and ignores query strings.
  app.get(GAP_YEAR_OFFLINE_PATH, (_req, res) => {
    res.status(404)
      .set("X-Robots-Tag", "noindex, nofollow")
      .set("Cache-Control", "no-store")
      .type("html")
      .send(GAP_YEAR_OFFLINE_HTML);
  });
}
