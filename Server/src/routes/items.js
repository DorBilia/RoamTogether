import { Router } from "express";
import {
    createItem,
    deleteFile,
    deleteItem,
    downloadFile,
    listItemTypes,
    updateItem,
    uploadItemFile,
} from "../controllers/items.js";
import { authenticate, requireFileRole, requireItemRole, requireTripRole } from "../middleware/auth.js";
import { uploadFile } from "../middleware/upload.js";
import { validateBody } from "../middleware/validate.js";
import { createItemDTO, updateItemDTO } from "./DTO/items.js";

export const itemsRouter = Router();

itemsRouter.get("/api/item-types", authenticate, listItemTypes);

itemsRouter.post("/api/trips/:tripId/items", requireTripRole("Editor"), validateBody(createItemDTO), createItem);
itemsRouter.put("/api/trips/:tripId/items/:itemId", requireTripRole("Editor"), validateBody(updateItemDTO), updateItem);
itemsRouter.delete("/api/trips/:tripId/items/:itemId", requireTripRole("Editor"), deleteItem);

itemsRouter.post("/api/items/:itemId/files", requireItemRole("Editor"), uploadFile, uploadItemFile);
itemsRouter.get("/api/files/:fileId", requireFileRole("Viewer"), downloadFile);
itemsRouter.delete("/api/files/:fileId", requireFileRole("Editor"), deleteFile);

export default itemsRouter;
