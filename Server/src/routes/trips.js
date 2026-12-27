import { Router } from "express";
import { createTripDTO, updateTripDTO } from "./DTO/trips.js";

export const tripsRouter = Router();

tripsRouter.get("/api/trips", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

tripsRouter.post("/api/trips", (req, res) => {
    const parsed = createTripDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

tripsRouter.get("/api/trips/:tripId", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

tripsRouter.put("/api/trips/:tripId", (req, res) => {
    const parsed = updateTripDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

tripsRouter.delete("/api/trips/:tripId", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

export default tripsRouter;
