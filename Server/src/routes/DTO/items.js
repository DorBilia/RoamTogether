import { IANAZone } from "luxon";
import { z } from "zod";
import { SUPPORTED_CURRENCIES } from "../../services/rates.js";

const MAX_DECIMAL_10_2 = 99999999.99;

export const localTimeSchema = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, "Expected a local time such as 2027-07-15T08:30");

export const timeZoneSchema = z
    .string()
    .max(64)
    .refine((zone) => IANAZone.isValidZone(zone), "Expected an IANA time zone");

export const priceSchema = z.number().nonnegative().max(MAX_DECIMAL_10_2);

export const currencySchema = z
    .string()
    .trim()
    .toUpperCase()
    .refine((code) => SUPPORTED_CURRENCIES.has(code), "Unsupported currency");

const itemBodySchema = z
    .object({
        item_type_id: z.number().int().positive(),
        title: z.string().trim().min(1, "Title is required").max(100),
        description: z.string().trim().nullish(),
        start_local: localTimeSchema,
        start_tz: timeZoneSchema,
        end_local: localTimeSchema.nullish(),
        end_tz: timeZoneSchema.nullish(),
        price: priceSchema.nullish(),
        currency: currencySchema.nullish(),
    })
    .refine((data) => (data.price == null) === (data.currency == null), {
        message: "price and currency must be provided together",
        path: ["currency"],
    });

/** Validates `POST /api/trips/:tripId/items` payloads against the `items` (and optional `expenses`) ERD tables. */
export const createItemDTO = itemBodySchema;

/** Validates `PUT /api/trips/:tripId/items/:itemId` payloads against the `items` (and optional `expenses`) ERD tables. */
export const updateItemDTO = itemBodySchema;
