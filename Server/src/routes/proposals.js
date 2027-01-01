import { Router } from "express";
import {
    approveProposal,
    createProposal,
    listProposals,
    voteOnProposal,
} from "../controllers/proposals.js";
import { requireProposalRole, requireTripRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { createProposalDTO, voteDTO } from "./DTO/proposals.js";

export const proposalsRouter = Router();

proposalsRouter.get("/api/trips/:tripId/proposals", requireTripRole("Viewer"), listProposals);
proposalsRouter.post("/api/trips/:tripId/proposals", requireTripRole("Viewer"), validateBody(createProposalDTO), createProposal);
proposalsRouter.put("/api/proposals/:proposalId/vote", requireProposalRole("Viewer"), validateBody(voteDTO), voteOnProposal);
proposalsRouter.post("/api/proposals/:proposalId/approve", requireProposalRole("Editor"), approveProposal);

export default proposalsRouter;
