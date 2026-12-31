import { randomUUID } from "node:crypto";
import multer from "multer";
import { createHttpError } from "../controllers/auth.js";
import { UPLOAD_DIR } from "../services/files.js";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const upload = multer({
    storage: multer.diskStorage({
        destination: UPLOAD_DIR,
        filename: (req, file, cb) => {
            const safeName = file.originalname.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").slice(-100);
            cb(null, `${randomUUID()}-${safeName}`);
        },
    }),
    limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    defParamCharset: "utf8",
}).single("file");

export function uploadFile(req, res, next) {
    upload(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            return next(createHttpError(err.code === "LIMIT_FILE_SIZE" ? 413 : 400, err.message));
        }
        if (err) {
            return next(err);
        }
        if (!req.file) {
            return next(createHttpError(400, "A file is required"));
        }
        next();
    });
}
