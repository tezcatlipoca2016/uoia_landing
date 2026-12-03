import type { Express } from "express";

/** Keep previously shared academy download links on the corrected editions. */
export const UPDATED_FAMILY_MATERIALS: Readonly<Record<string, string>> = {
  "/manus-storage/UOIA-Parent-Media-Kit-English_c54ba6dc.pdf": "/manus-storage/UOIA-Parent-Media-Kit-English-Updated-Locations_2c0e7627.pdf",
  "/manus-storage/UOIA-Parent-Media-Kit-Spanish_03f7b67d.pdf": "/manus-storage/UOIA-Parent-Media-Kit-Spanish-Updated-Locations_96995502.pdf",
};

export function registerFamilyMaterialRedirects(app: Express) {
  for (const [previousPath, updatedPath] of Object.entries(UPDATED_FAMILY_MATERIALS)) {
    app.get(previousPath, (_req, res) => {
      res.set("Cache-Control", "no-store").redirect(302, updatedPath);
    });
  }
}
