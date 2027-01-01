import { checkRole, createHttpError, decodeToken } from "../controllers/auth.js";
import { File, Item } from "../models/items.js";
import { Proposal } from "../models/proposals.js";
import { Trip } from "../models/trips.js";

async function findOr404(model, id, name) {
    const record = /^\d+$/.test(id) ? await model.findByPk(id) : null;
    if (!record) {
        throw createHttpError(404, `${name} not found`);
    }
    return record;
}

export function authenticate(req, res, next) {
    req.userId = decodeToken(req.headers.authorization).userId;
    next();
}

function requireRole(role, loadTripId) {
    return async (req, res, next) => {
        req.userId = decodeToken(req.headers.authorization).userId;
        req.tripId = await loadTripId(req);
        req.role = await checkRole(req.headers.authorization, req.tripId, role);
        next();
    };
}

export function requireTripRole(role) {
    return requireRole(role, async (req) => {
        req.trip = await findOr404(Trip, req.params.tripId, "Trip");
        return req.trip.Id;
    });
}

export function requireItemRole(role) {
    return requireRole(role, async (req) => {
        req.item = await findOr404(Item, req.params.itemId, "Item");
        return req.item.TripId;
    });
}

export function requireFileRole(role) {
    return requireRole(role, async (req) => {
        req.storedFile = await findOr404(File, req.params.fileId, "File");
        const item = await Item.findByPk(req.storedFile.ItemId);
        return item.TripId;
    });
}

export function requireProposalRole(role) {
    return requireRole(role, async (req) => {
        req.proposal = await findOr404(Proposal, req.params.proposalId, "Proposal");
        return req.proposal.trip_id;
    });
}
