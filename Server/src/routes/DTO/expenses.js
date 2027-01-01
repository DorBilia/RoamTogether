import { z } from "zod";
import { currencySchema, priceSchema } from "./items.js";

const expenseBaseSchema = z.object({
    item_type_id: z.number().int().positive(),
    amount: priceSchema,
    currency: currencySchema,
    description: z.string().trim().max(255).nullish(),
});

/** Validates `POST /api/trips/:tripId/expenses` payloads against the `expenses` ERD table. */
export const createExpenseDTO = expenseBaseSchema.extend({
    item_id: z.number().int().positive().nullish(),
});

/** Validates `PUT /api/trips/:tripId/expenses/:expenseId` payloads against the `expenses` ERD table. */
export const updateExpenseDTO = expenseBaseSchema;
