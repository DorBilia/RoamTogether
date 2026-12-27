import { z } from "zod";

const MAX_DECIMAL_10_2 = 99999999.99;

const tripBodySchema = z
    .object({
        destination: z.string().trim().min(1, "Destination is required").max(100),
        start_date: z.iso.date(),
        end_date: z.iso.date(),
        budget: z.number().nonnegative().max(MAX_DECIMAL_10_2).nullable().optional(),
    })
    .refine((data) => data.end_date >= data.start_date, {
        message: "end_date must be on or after start_date",
        path: ["end_date"],
    });

/** Validates `POST /api/trips` payloads against the `trips` ERD table. */
export const createTripDTO = tripBodySchema;

/** Validates `PUT /api/trips/:tripId` payloads against the `trips` ERD table. */
export const updateTripDTO = tripBodySchema;
