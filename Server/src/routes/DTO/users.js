import { z } from "zod";

const TRIP_MEMBER_ROLES = ["Viewer", "Editor", "Admin"];

/** Validates `POST /api/trips/:tripId/members` payloads against `users.Email` and `trip_members.Role`. */
export const addTripUserDTO = z.object({
    email: z.string().trim().pipe(z.email().max(50)),
    role: z.enum(TRIP_MEMBER_ROLES),
});

/** Validates `PUT /api/trips/:tripId/members/:userId` payloads against `trip_members.Role`. */
export const updateTripUserRoleDTO = z.object({
    role: z.enum(TRIP_MEMBER_ROLES),
});
