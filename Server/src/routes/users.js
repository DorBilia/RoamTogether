import { Router } from "express";
import { addTripUserDTO, updateTripUserRoleDTO } from "./DTO/users.js";

export const usersRouter = Router();

usersRouter.get("/api/trips/:tripId/users", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

usersRouter.post("/api/trips/:tripId/users", (req, res) => {
    const parsed = addTripUserDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

usersRouter.put("/api/trips/:tripId/users/:userId", (req, res) => {
    const parsed = updateTripUserRoleDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

usersRouter.delete("/api/trips/:tripId/users/:userId", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

export default usersRouter;
