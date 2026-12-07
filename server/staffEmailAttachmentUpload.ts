import { Express, Request, Response } from "express";
import multer, { FileFilterCallback } from "multer";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { storagePut } from "./storage";
import { requireActiveStaff, requireStaffMutationOrigin } from "./staffSessionSecurity";
import { APPROVED_UPLOAD_TYPES, identifyUploadContent } from "./uploadContentAssurance";
import { clearUploadBuffers, guardMultipartStream, reserveUploadQuota } from "./uploadQuota";
import { enforceUploadMalwarePolicy } from "./uploadMalwareGate";

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
// The endpoint accepts ONE file per request; composer/send still accepts 3 / 25 MB total.
const MAX_ATTACHMENT_COUNT = 1;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_ATTACHMENT_BYTES, files: MAX_ATTACHMENT_COUNT,
    fields: 0, parts: 2, fieldSize: 0, fieldNameSize: 60, headerPairs: 40,
  },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (Object.prototype.hasOwnProperty.call(APPROVED_UPLOAD_TYPES, file.mimetype)) return cb(null, true);
    cb(new Error("Only PDF, Word, Excel, PowerPoint, JPG, and PNG files are allowed."));
  },
});
function failed(res: Response, error: unknown) {
  const safe = error instanceof TRPCError;
  const status = safe && error.code === "UNAUTHORIZED" ? 401 :
    safe && error.code === "FORBIDDEN" ? 403 : safe && error.code === "BAD_REQUEST" ? 400 :
    safe && error.code === "TOO_MANY_REQUESTS" ? 429 : 500;
  // Do not log request cookies, multipart filenames, storage URLs or auth errors.
  res.status(status).json({ error: status === 401 ? "Please sign in again." : status === 403 ? "Admissions or administrator access is required." :
    status === 429 ? "Upload limit reached. Please try again later." : status === 400 && safe ? error.message : "The attachment could not be uploaded. Please try again." });
}
export function registerStaffEmailAttachmentUpload(app: Express) {
  app.post("/api/staff-email-attachment", async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    let release = () => {};
    try {
      requireStaffMutationOrigin(req);
      const staff = await requireActiveStaff(req, ["admin", "admissions"]);
      release = await reserveUploadQuota(req, `staff:${staff.actor}`);
    } catch (error) { failed(res, error); return; }
    let rejected = false;
    const cleanupStream = guardMultipartStream(req, error => {
      rejected = true; release(); clearUploadBuffers(req); failed(res, error);
    });
    // Reject unauthenticated/deactivated/teacher requests before buffering files.
    upload.single("file")(req, res, async uploadError => {
      if (rejected) { clearUploadBuffers(req); return; }
      cleanupStream();
      try {
        if (uploadError) {
          res.status(400).json({ error: "Attachment upload failed. Check the file type and 10 MB size limit." });
          return;
        }
        await requireActiveStaff(req, ["admin", "admissions"]);
        const file = req.file;
        if (!file) { res.status(400).json({ error: "No file was provided." }); return; }
        if (Object.keys(req.body ?? {}).length) throw new TRPCError({ code: "BAD_REQUEST", message: "Only one attachment is allowed per upload." });
        const validated = identifyUploadContent(file.buffer, file.originalname, file.mimetype, "staff");
        await enforceUploadMalwarePolicy(file.buffer);
        // A configured scanner can take time; revocation must win before storage.
        await requireActiveStaff(req, ["admin", "admissions"]);
        const uploaded = await storagePut(`staff-email-attachments/${nanoid(20)}${validated.extension}`, file.buffer, validated.mimeType);
        res.json({ key: uploaded.key, fileName: validated.fileName, mimeType: validated.mimeType, sizeBytes: validated.sizeBytes });
      } catch (error) { failed(res, error); }
      finally { clearUploadBuffers(req); release(); }
    });
  });
}
