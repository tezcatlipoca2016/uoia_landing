import { Express, Request, Response } from "express";
import multer, { FileFilterCallback } from "multer";
import { jwtVerify } from "jose";
import { nanoid } from "nanoid";
import { storagePut } from "./storage";

const STAFF_COOKIE = "staff_session";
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
    if (ALLOWED_FILE_TYPES.has(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error("Only PDF, Word, Excel, PowerPoint, JPG, and PNG files are allowed."));
  },
});

function getStaffSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not set");
  return new TextEncoder().encode(`${secret}_staff`);
}

function sanitizeFileName(originalName: string, extension: string) {
  const base = originalName
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9._ -]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
  return `${base || "parent-document"}${extension}`;
}

function hasEligibleStaffSession(req: Request) {
  const cookie = req.headers.cookie || "";
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
  return match?.[1] ?? null;
}

export function registerStaffEmailAttachmentUpload(app: Express) {
  app.post("/api/staff-email-attachment", (req, res) => {
    upload.single("file")(req, res, async uploadError => {
      if (uploadError) {
        const message = uploadError instanceof Error ? uploadError.message : "Attachment upload failed.";
        res.status(400).json({ error: message });
        return;
      }

      try {
        const token = hasEligibleStaffSession(req);
        if (!token) {
          res.status(401).json({ error: "A staff session is required." });
          return;
        }
        const { payload } = await jwtVerify(token, getStaffSecret());
        if (payload.role !== "admin" && payload.role !== "admissions") {
          res.status(403).json({ error: "Admissions or administrator access is required." });
          return;
        }

        const file = req.file;
        if (!file) {
          res.status(400).json({ error: "No file was provided." });
          return;
        }
        const extension = ALLOWED_FILE_TYPES.get(file.mimetype);
        if (!extension) {
          res.status(400).json({ error: "This file type is not allowed." });
          return;
        }

        const fileName = sanitizeFileName(file.originalname, extension);
        const key = `staff-email-attachments/${nanoid(20)}${extension}`;
        const uploaded = await storagePut(key, file.buffer, file.mimetype);
        res.json({
          key: uploaded.key,
          fileName,
          mimeType: file.mimetype,
          sizeBytes: file.size,
        });
      } catch (error) {
        console.error("[StaffEmailAttachmentUpload] error:", error);
        res.status(500).json({ error: "The attachment could not be uploaded. Please try again." });
      }
    });
  });
}
