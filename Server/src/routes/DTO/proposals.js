import { z } from "zod";
import { currencySchema, localTimeSchema, priceSchema, timeZoneSchema } from "./items.js";

export const createProposalDTO = z
    .object({
        title: z.string().trim().min(1, "Title is required").max(100),
        start_local: localTimeSchema,
        end_local: localTimeSchema.nullish(),
        start_tz: timeZoneSchema,
        est_price: priceSchema.nullish(),
        currency: currencySchema.nullish(),
    })
    .refine((data) => (data.est_price == null) === (data.currency == null), {
        message: "est_price and currency must be provided together",
        path: ["currency"],
    });

export const voteDTO = z.object({
    value: z.union([z.literal(1), z.literal(-1)]),
});
