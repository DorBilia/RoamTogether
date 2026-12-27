import { z } from "zod";

const MAX_DECIMAL_10_2 = 99999999.99;

const itemBodySchema = z
    .object({
        item_type_id: z.number().int().positive(),
        title: z.string().trim().min(1, "Title is required").max(100),
        description: z.string().trim().nullable().optional(),
        time: z.iso.datetime({ offset: true, local: true }).nullable().optional(),
        amount: z.number().nonnegative().max(MAX_DECIMAL_10_2).nullable().optional(),
        currency: z
            .string()
            .trim()
            .length(3, "Currency must be a 3-letter ISO code")
            .transform((val) => val.toUpperCase())
            .nullable()
            .optional(),
    })
    .refine(
        (data) => {
            const hasAmount = data.amount !== null && data.amount !== undefined;
            const hasCurrency = data.currency !== null && data.currency !== undefined;
            return hasAmount === hasCurrency;
        },
        {
            message: "amount and currency must be provided together",
            path: ["currency"],
        }
    );

/** Validates `POST /api/trips/:tripId/items` payloads against the `items` (and optional `expenses`) ERD tables. */
export const createItemDTO = itemBodySchema;

/** Validates `PUT /api/trips/:tripId/items/:itemId` payloads against the `items` (and optional `expenses`) ERD tables. */
export const updateItemDTO = itemBodySchema;

/** Validates `POST /api/trips/:tripId/items/:itemId/files` payloads against the `files` ERD table. */
export const createFileDTO = z.object({
    file_path: z.string().trim().min(1, "File path is required").max(255),
});
