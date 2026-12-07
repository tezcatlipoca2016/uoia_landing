import type { Express } from "express";
import { registerLegacyDocumentDownloads } from "./legacyDocumentSecurity";

/** Kept as the server bootstrap integration point; raw public uploads are retired. */
export function registerReturningDocUpload(app: Express) {
  app.post("/api/upload-returning-doc", (_req, res) => {
    // Do not invoke multer or accept bytes on this unauthenticated legacy endpoint.
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.status(410).json({
      error: "Document uploads have moved to the protected enrollment workflow.",
      errorEs: "Los documentos se cargan ahora en el proceso protegido de inscripción.",
      enrollmentUrl: "/enrollment",
    });
  });
  registerLegacyDocumentDownloads(app);
}
