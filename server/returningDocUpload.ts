import { Express, Request, Response, NextFunction } from "express";
import multer, { FileFilterCallback } from "multer";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 16 * 1024 * 1024 },
  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
  ) => {
    const allowed = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, JPG, and PNG files are allowed."));
    }
  },
});

interface UploadedRequest extends Request {
  file?: Express.Multer.File;
}

export function registerReturningDocUpload(app: Express) {
  app.post(
    "/api/upload-returning-doc",
    upload.single("file"),
    async (req: UploadedRequest, res: Response, _next: NextFunction) => {
      try {
        const file = req.file;
        if (!file) {
          res.status(400).json({ error: "No file provided." });
          return;
        }

        const ext = file.originalname.split(".").pop()?.toLowerCase() || "bin";
        const key = `returning-docs/${nanoid(16)}.${ext}`;
        const { url } = await storagePut(key, file.buffer, file.mimetype);

        const rawLabel = (req.body as { label?: string }).label || "Document";
        const label =
          rawLabel === "Passport" ||
          file.originalname.toLowerCase().includes("passport")
            ? "Passport"
            : "Medical Record";

        res.json({ key, url, label });
      } catch (err) {
        console.error("[ReturningDocUpload] error:", err);
        res.status(500).json({ error: "Upload failed." });
      }
    }
  );
}
