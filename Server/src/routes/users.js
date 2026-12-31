import { Router } from "express";
import { addMember, listMembers, removeMember, updateMemberRole } from "../controllers/users.js";
import { requireTripRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { addTripUserDTO, updateTripUserRoleDTO } from "./DTO/users.js";

export const usersRouter = Router();

usersRouter.get("/api/trips/:tripId/members", requireTripRole("Viewer"), listMembers);
usersRouter.post("/api/trips/:tripId/members", requireTripRole("Editor"), validateBody(addTripUserDTO), addMember);
usersRouter.put("/api/trips/:tripId/members/:userId", requireTripRole("Editor"), validateBody(updateTripUserRoleDTO), updateMemberRole);
usersRouter.delete("/api/trips/:tripId/members/:userId", requireTripRole("Editor"), removeMember);

export default usersRouter;
