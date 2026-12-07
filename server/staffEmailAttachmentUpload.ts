import { Express, Request, Response } from "express";
import multer, { FileFilterCallback } from "multer";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { storagePut } from "./storage";
import { requireActiveStaff, requireStaffMutationOrigin } from "./staffSessionSecurity";

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const MAX_ATTACHMENT_COUNT = 3;
const ALLOWED_FILE_TYPES = new Map<string, string>([
  ["application/pdf", ".pdf"],
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".docx"],
  ["application/msword", ".doc"],
  ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsx"],
  ["application/vnd.ms-excel", ".xls"],
  ["application/vnd.openxmlformats-officedocument.presentationml.presentation", ".pptx"],
  ["application/vnd.ms-powerpoint", ".ppt"],
]);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_ATTACHMENT_BYTES, files: MAX_ATTACHMENT_COUNT },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (ALLOWED_FILE_TYPES.has(file.mimetype)) return cb(null, true);
    cb(new Error("Only PDF, Word, Excel, PowerPoint, JPG, and PNG files are allowed."));
  },
});
function sanitizeFileName(originalName: string, extension: string) {
  const base = originalName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9._ -]/g, "").replace(/\s+/g, " ").trim().slice(0, 100);
  return `${base || "parent-document"}${extension}`;
}
function failed(res: Response, error: unknown) {
  const status = error instanceof TRPCError && error.code === "UNAUTHORIZED" ? 401 :
    error instanceof TRPCError && error.code === "FORBIDDEN" ? 403 : 500;
  // Do not log request cookies, multipart filenames, storage URLs or auth errors.
  res.status(status).json({ error: status === 401 ? "Please sign in again." : status === 403 ? "Admissions or administrator access is required." : "The attachment could not be uploaded. Please try again." });
}
export function registerStaffEmailAttachmentUpload(app: Express) {
  app.post("/api/staff-email-attachment", async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    try {
      requireStaffMutationOrigin(req);
      await requireActiveStaff(req, ["admin", "admissions"]);
    } catch (error) { failed(res, error); return; }
    // Reject unauthenticated/deactivated/teacher requests before buffering files.
    upload.single("file")(req, res, async uploadError => {
      if (uploadError) {
        res.status(400).json({ error: "Attachment upload failed. Check the file type and 10 MB size limit." });
        return;
      }
      try {
        await requireActiveStaff(req, ["admin", "admissions"]);
        const file = req.file;
        if (!file) { res.status(400).json({ error: "No file was provided." }); return; }
        const extension = ALLOWED_FILE_TYPES.get(file.mimetype);
        if (!extension) { res.status(400).json({ error: "This file type is not allowed." }); return; }
        const fileName = sanitizeFileName(file.originalname, extension);
        const uploaded = await storagePut(`staff-email-attachments/${nanoid(20)}${extension}`, file.buffer, file.mimetype);
        res.json({ key: uploaded.key, fileName, mimeType: file.mimetype, sizeBytes: file.size });
      } catch (error) { failed(res, error); }
      finally { req.file?.buffer.fill(0); }
    });
  });
}
