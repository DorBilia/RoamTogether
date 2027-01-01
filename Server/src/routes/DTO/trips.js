import { z } from "zod";
import { priceSchema, timeZoneSchema } from "./items.js";

const tripFields = z.object({
    name: z.string().trim().min(1, "Name is required").max(100),
    destination: z.string().trim().min(1, "Destination is required").max(100),
    start_date: z.iso.date(),
    end_date: z.iso.date(),
    budget: priceSchema.nullish(),
    timezone: timeZoneSchema,
});

const endsAfterStart = (data) => data.end_date >= data.start_date;
const dateOrderError = {
    message: "end_date must be on or after start_date",
    path: ["end_date"],
};

/** Validates `POST /api/trips` payloads against the `trips` ERD table. */
export const createTripDTO = tripFields.refine(endsAfterStart, dateOrderError);

/** Validates `PUT /api/trips/:tripId` payloads against the `trips` ERD table. */
export const updateTripDTO = tripFields
    .partial({ timezone: true })
    .refine(endsAfterStart, dateOrderError);
