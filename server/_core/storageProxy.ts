import type { Express } from "express";
import { ENV } from "./env";

// Defense in depth ONLY: managed production storage can bypass this Express route.
// Legacy object bytes must also be encrypted in place; see scripts/encrypt-legacy-documents.ts.
const PRIVATE_PREFIXES = new Set(["returning-docs", "enrollment-encrypted", "staff-email-attachments"]);
export function isPublicStorageKey(value: unknown): value is string {
  if (typeof value !== "string" || !value || value.length > 1024) return false;
  let decoded = value;
  try {
    for (let i = 0; i < 4 && decoded.includes("%"); i++) {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
  } catch { return false; }
  if (decoded.includes("%") || /[\\\x00-\x1f\x7f?#]/.test(decoded)) return false;
  const segments = decoded.split("/");
  if (segments.some(segment => !segment || segment === "." || segment === "..")) return false;
  return !PRIVATE_PREFIXES.has(segments[0].toLowerCase());
}
export function registerStorageProxy(app: Express) {
  app.get("/manus-storage/*", async (req, res) => {
    const key = (req.params as unknown as Record<number, string>)[0];
    res.set("Cache-Control", "no-store");
    res.set("X-Content-Type-Options", "nosniff");
    if (!isPublicStorageKey(key)) {
      res.status(404).send("Storage object unavailable");
      return;
    }
    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }
    try {
      const forgeUrl = new URL("v1/storage/presign/get", ENV.forgeApiUrl.replace(/\/+$/, "") + "/");
      forgeUrl.searchParams.set("path", key);
      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
        signal: AbortSignal.timeout(30_000),
      });
      if (!forgeResp.ok) {
        // Never print upstream bodies (may contain signed URLs or private paths).
        res.status(502).send("Storage backend error");
        return;
      }
      const { url } = (await forgeResp.json()) as { url: string };
      if (!url || new URL(url).protocol !== "https:") {
        res.status(502).send("Invalid signed URL from backend");
        return;
      }
      res.redirect(307, url);
    } catch {
      res.status(502).send("Storage proxy error");
    }
  });
}
