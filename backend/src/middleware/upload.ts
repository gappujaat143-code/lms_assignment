import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";

const uploadDir = path.join(__dirname, "..", "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (req: Request, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${(req as any).user?._id || "anon"}-${Date.now()}${ext}`;
    cb(null, unique);
  },
});

const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err: any = new Error("Only PDF, JPG, and PNG files are allowed.");
    err.status = 400;
    cb(err);
  }
};

export const uploadSalarySlip = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// Normalizes Multer's own errors (e.g. file-too-large) to 400s with a clean message,
// instead of falling through to the generic 500 handler in app.ts.
export const handleUploadError = (err: any, _req: Request, res: any, next: any) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "File must be 5 MB or smaller." : err.message;
    return res.status(400).json({ message });
  }
  if (err) {
    return res.status(err.status || 400).json({ message: err.message || "Upload failed." });
  }
  next();
};
