import { z } from "zod";

// bcrypt ignores everything past 72 bytes
const MAX_PASSWORD_BYTES = 72;

export const signupDTO = z.object({
    email: z.string().trim().pipe(z.email().max(50)),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .refine((val) => Buffer.byteLength(val) <= MAX_PASSWORD_BYTES, "Password is too long"),
});

export const loginDTO = z.object({
    email: z.string().trim().min(1),
    password: z.string().min(1),
});
