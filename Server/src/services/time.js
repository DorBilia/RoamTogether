import { DateTime } from "luxon";
import { createHttpError } from "../controllers/auth.js";

const LOCAL_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";

export function localToUtc(local, zone) {
    const parsed = DateTime.fromISO(local, { zone });
    if (!parsed.isValid) {
        throw createHttpError(400, `Invalid date or time zone: ${local} ${zone}`);
    }

    // Luxon shifts times skipped by DST forward instead of rejecting them
    const wallClock = DateTime.fromISO(local, { zone: "utc" }).toFormat(LOCAL_FORMAT);
    if (parsed.toFormat(LOCAL_FORMAT) !== wallClock) {
        throw createHttpError(400, "השעה לא קיימת בתאריך זה באזור הזמן שנבחר");
    }

    // A time repeated by DST resolves to its first occurrence
    const occurrences = parsed.getPossibleOffsets().map((option) => option.toMillis());
    return new Date(Math.min(...occurrences));
}

export function utcToLocal(date, zone) {
    return DateTime.fromJSDate(date, { zone }).toFormat(LOCAL_FORMAT);
}

export function toUtcRange({ start_local, start_tz, end_local, end_tz }) {
    const startUtc = localToUtc(start_local, start_tz);
    const endUtc = end_local ? localToUtc(end_local, end_tz ?? start_tz) : startUtc;
    if (endUtc < startUtc) {
        throw createHttpError(400, "End time must not be before start time");
    }

    return {
        start_utc: startUtc,
        end_utc: endUtc,
        start_tz,
        end_tz: end_local ? end_tz ?? start_tz : start_tz,
    };
}
