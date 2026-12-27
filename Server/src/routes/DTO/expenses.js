import { z } from "zod";

const MAX_DECIMAL_10_2 = 99999999.99;

const expenseBaseSchema = z.object({
    type: z.number().int().positive(),
    amount: z.number().nonnegative().max(MAX_DECIMAL_10_2),
    currency: z
        .string()
        .trim()
        .length(3, "Currency must be a 3-letter ISO code")
        .transform((val) => val.toUpperCase()),
    description: z.string().trim().max(255).nullable().optional(),
});

/** Validates `POST /api/trips/:tripId/expenses` payloads against the `expenses` ERD table. */
export const createExpenseDTO = expenseBaseSchema.extend({
    item: z.number().int().positive().nullable().optional(),
});

/** Validates `PUT /api/trips/:tripId/expenses/:expenseId` payloads against the `expenses` ERD table. */
export const updateExpenseDTO = expenseBaseSchema;
