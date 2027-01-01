import { Router } from "express";
import { createTrip, deleteTrip, getTrip, listTrips, updateTrip } from "../controllers/trips.js";
import { authenticate, requireTripRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { createTripDTO, updateTripDTO } from "./DTO/trips.js";

export const tripsRouter = Router();

tripsRouter.get("/api/trips", authenticate, listTrips);
tripsRouter.post("/api/trips", authenticate, validateBody(createTripDTO), createTrip);
tripsRouter.get("/api/trips/:tripId", requireTripRole("Viewer"), getTrip);
tripsRouter.put("/api/trips/:tripId", requireTripRole("Editor"), validateBody(updateTripDTO), updateTrip);
tripsRouter.delete("/api/trips/:tripId", requireTripRole("Admin"), deleteTrip);

export default tripsRouter;
