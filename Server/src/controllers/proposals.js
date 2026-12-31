import { sequelize } from "../models/database.js";
import { Expense } from "../models/expenses.js";
import { ATTRACTION_TYPE_ID } from "../models/items.js";
import { Proposal, Vote } from "../models/proposals.js";
import { Trip, TripMember } from "../models/trips.js";
import { convertToAgorot } from "../services/rates.js";
import { toUtcRange, utcToLocal } from "../services/time.js";
import { createHttpError } from "./auth.js";
import { getItemWithConflicts, saveNewItem } from "./items.js";

function presentProposal(proposal, memberIds, userId) {
    const votes = proposal.Votes.filter((vote) => memberIds.has(vote.user_id));
    const votesFor = votes.filter((vote) => vote.value === 1).length;
    const votesNeeded = Math.floor(memberIds.size / 2) + 1;
    const passed = proposal.status === "open" && votesFor >= votesNeeded;

    return {
        id: proposal.id,
        trip_id: proposal.trip_id,
        created_by: proposal.created_by,
        title: proposal.title,
        start_utc: proposal.start_utc,
        end_utc: proposal.end_utc,
        start_local: utcToLocal(proposal.start_utc, proposal.start_tz),
        end_local: utcToLocal(proposal.end_utc, proposal.start_tz),
        start_tz: proposal.start_tz,
        est_price: proposal.est_price,
        currency: proposal.currency,
        status: passed ? "passed" : proposal.status,
        votes_for: votesFor,
        votes_against: votes.length - votesFor,
        votes_needed: votesNeeded,
        my_vote: votes.find((vote) => vote.user_id === userId)?.value ?? null,
    };
}

async function loadProposals(where, tripId, userId) {
    const [proposals, members] = await Promise.all([
        Proposal.findAll({ where, include: Vote, order: [["id", "DESC"]] }),
        TripMember.findAll({ where: { TripId: tripId }, attributes: ["UserId"] }),
    ]);
    const memberIds = new Set(members.map(({ UserId }) => UserId));
    return proposals.map((proposal) => presentProposal(proposal, memberIds, userId));
}

async function loadProposal(id, req) {
    const [proposal] = await loadProposals({ id }, req.tripId, req.userId);
    return proposal;
}

async function assertWithinBudget(tripId, price, currency) {
    const { Budget } = await Trip.findByPk(tripId);
    if (price == null || Budget == null) {
        return;
    }

    const expenses = await Expense.findAll({ where: { TripId: tripId } });
    const amounts = await convertToAgorot([...expenses, { amount: price, currency }]);
    const total = amounts.reduce((sum, amount) => sum + amount, 0);
    if (total > Math.round(Budget * 100)) {
        throw createHttpError(409, "The estimated price exceeds the remaining budget");
    }
}

export async function listProposals(req, res) {
    res.json(await loadProposals({ trip_id: req.tripId }, req.tripId, req.userId));
}

export async function createProposal(req, res) {
    const { title, est_price, currency } = req.body;
    const { start_utc, end_utc, start_tz } = toUtcRange(req.body);

    const proposal = await Proposal.create({
        trip_id: req.tripId,
        created_by: req.userId,
        title,
        start_utc,
        end_utc,
        start_tz,
        est_price,
        currency,
    });
    res.status(201).json(await loadProposal(proposal.id, req));
}

export async function voteOnProposal(req, res) {
    const { proposal } = req;
    if (proposal.status === "approved") {
        throw createHttpError(409, "Voting on this proposal is closed");
    }

    await Vote.upsert({ proposal_id: proposal.id, user_id: req.userId, value: req.body.value });
    res.json(await loadProposal(proposal.id, req));
}

export async function approveProposal(req, res) {
    const proposal = await loadProposal(req.proposal.id, req);
    if (proposal.status !== "passed") {
        throw createHttpError(
            409,
            proposal.status === "approved" ? "Proposal is already approved" : "Proposal has not passed the vote"
        );
    }
    await assertWithinBudget(req.tripId, proposal.est_price, proposal.currency);

    const item = await sequelize.transaction(async (transaction) => {
        // The status condition keeps concurrent approvals from creating two items
        const [updated] = await Proposal.update(
            { status: "approved" },
            { where: { id: proposal.id, status: "open" }, transaction }
        );
        if (updated === 0) {
            throw createHttpError(409, "Proposal is already approved");
        }

        return saveNewItem(
            req.tripId,
            {
                item_type_id: ATTRACTION_TYPE_ID,
                title: proposal.title,
                start_local: proposal.start_local,
                start_tz: proposal.start_tz,
                end_local: proposal.end_local,
                price: proposal.est_price,
                currency: proposal.currency,
            },
            transaction
        );
    });

    res.status(201).json({
        proposal: await loadProposal(proposal.id, req),
        ...(await getItemWithConflicts(req.tripId, item.Id)),
    });
}
