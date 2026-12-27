import { Router } from "express";
import { createFileDTO, createItemDTO, updateItemDTO } from "./DTO/items.js";

export const itemsRouter = Router();

itemsRouter.get("/api/item-types", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

itemsRouter.post("/api/trips/:tripId/items", (req, res) => {
    const parsed = createItemDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

itemsRouter.put("/api/trips/:tripId/items/:itemId", (req, res) => {
    const parsed = updateItemDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

itemsRouter.delete("/api/trips/:tripId/items/:itemId", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

itemsRouter.post("/api/trips/:tripId/items/:itemId/files", (req, res) => {
    const parsed = createFileDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

itemsRouter.get("/api/trips/:tripId/items/:itemId/files/:fileId", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

itemsRouter.delete("/api/trips/:tripId/items/:itemId/files/:fileId", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

export default itemsRouter;
