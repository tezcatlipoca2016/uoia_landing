import type { Express, Request, Response } from "express";
import multer from "multer";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "../shared/const";
import { ENROLLMENT_MAX_FILE_BYTES } from "../shared/fullEnrollment";
import { sdk } from "./_core/sdk";
import type { TrpcContext } from "./_core/context";
import { clearUploadBuffers, guardMultipartStream, reserveUploadQuota } from "./uploadQuota";
import { identifyUploadContent } from "./uploadContentAssurance";
import { enforceUploadMalwarePolicy } from "./uploadMalwareGate";
import {
  assertEnrollmentUploadAllowed,
  downloadEnrollmentDocument,
  requireEnrollmentFamily,
  uploadEnrollmentDocument,
} from "./enrollmentService";
import {
  enrollmentCookie,
  enrollmentError,
  requireEnrollmentOrigin,
  secureEqual,
} from "./enrollmentSecurity";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: ENROLLMENT_MAX_FILE_BYTES,
    files: 1,
    fields: 1,
    // Busboy emits partsLimit when the count REACHES this value, including
    // the final boundary. Separate file/field caps still reject extra input.
    parts: 3,
    fieldSize: 80,
    fieldNameSize: 60,
    headerPairs: 100,
  },
  fileFilter: (_req, file, cb) => {
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.mimetype))
      cb(enrollmentError("BAD_REQUEST", "Use a PDF, JPEG, or PNG document."));
    else cb(null, true);
  },
});
function failure(res: Response, error: unknown) {
  const statuses: Record<string, number> = {
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    TOO_MANY_REQUESTS: 429,
  };
  const safe = error instanceof TRPCError;
  res.setHeader("Cache-Control", "no-store");
  res
    .status(safe ? (statuses[error.code] ?? 500) : 500)
    .json({
      error: safe
        ? error.message
        : "Enrollment request could not be completed.",
    });
}
async function downloadContext(
  req: Request,
  res: Response
): Promise<TrpcContext> {
  let user: TrpcContext["user"] = null;
  if (enrollmentCookie(req, COOKIE_NAME)) {
    try {
      user = await sdk.authenticateRequest(req);
    } catch {
      /* Staff/family sessions are independent. */
    }
  }
  return { req, res, user };
}
export function registerEnrollmentUpload(app: Express) {
  app.post("/api/enrollment/upload", async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    let release = () => {};
    try {
      requireEnrollmentOrigin(req);
      const family = await requireEnrollmentFamily(req);
      // Authenticate and authorize before allocating any multer memory buffer.
      await assertEnrollmentUploadAllowed(family);
      release = await reserveUploadQuota(req, `enrollment:${family.applicationId}`);
      let rejected = false;
      const cleanupStream = guardMultipartStream(req, error => {
        rejected = true; release(); clearUploadBuffers(req); failure(res, error);
      });
      upload.single("file")(req, res, async err => {
        if (rejected) { clearUploadBuffers(req); return; }
        cleanupStream();
        if (err) {
          clearUploadBuffers(req); release();
          failure(
            res,
            enrollmentError(
              "BAD_REQUEST",
              "Upload must contain one PDF, JPEG, or PNG document up to 10 MB and its document category."
            )
          );
          return;
        }
        try {
          if (
            !req.file ||
            !req.body ||
            Object.keys(req.body).length !== 1 ||
            typeof req.body.requirementId !== "string" ||
            !/^[a-z][a-z0-9-]{0,59}$/.test(req.body.requirementId)
          )
            throw enrollmentError(
              "BAD_REQUEST",
              "A document and applicable category are required."
            );
          // Re-check live scoped authentication after parsing; service rechecks again under the row lock.
          const liveFamily = await requireEnrollmentFamily(req);
          if (
            liveFamily.applicationId !== family.applicationId ||
            !secureEqual(liveFamily.email, family.email)
          )
            throw enrollmentError(
              "UNAUTHORIZED",
              "Please verify enrollment access again."
            );
          identifyUploadContent(req.file.buffer, req.file.originalname, req.file.mimetype, "enrollment");
          await enforceUploadMalwarePolicy(req.file.buffer);
          const packet = await uploadEnrollmentDocument(
            liveFamily,
            req.body.requirementId,
            req.file.buffer,
            req.file.originalname,
            req.file.mimetype
          );
          res.json(packet);
        } catch (error) {
          failure(res, error);
        } finally {
          clearUploadBuffers(req); release();
        }
      });
    } catch (error) {
      release();
      failure(res, error);
    }
  });
  app.get("/api/enrollment/documents/:id", async (req, res) => {
    try {
      const id = z.string().uuid().safeParse(req.params.id);
      if (!id.success)
        throw enrollmentError("NOT_FOUND", "Document is unavailable.");
      const document = await downloadEnrollmentDocument(
        await downloadContext(req, res),
        id.data
      );
      res.setHeader("Cache-Control", "private, no-store, max-age=0");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Security-Policy", "sandbox; default-src 'none'");
      res.setHeader("Content-Type", document.mimeType);
      // Only ASCII safe names, no CRLF, path separators or inline execution.
      const name =
        document.fileName.replace(/[^a-zA-Z0-9._ -]/g, "").slice(0, 140) ||
        "enrollment-document";
      res.setHeader("Content-Disposition", `attachment; filename="${name}"`);
      res.send(document.bytes);
    } catch (error) {
      failure(res, error);
    }
  });
}
