import { mkdirSync } from "node:fs";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const UUID_PREFIX_LENGTH = 37;

export const UPLOAD_DIR = fileURLToPath(new URL("../../uploads", import.meta.url));
mkdirSync(UPLOAD_DIR, { recursive: true });

export function originalFileName(storedName) {
    return storedName.slice(UUID_PREFIX_LENGTH);
}

export async function removeStoredFiles(storedNames) {
    const results = await Promise.allSettled(
        storedNames.map((name) => unlink(path.join(UPLOAD_DIR, name)))
    );
    for (const { reason } of results) {
        if (reason && reason.code !== "ENOENT") {
            console.error("Failed to delete file:", reason);
        }
    }
}
