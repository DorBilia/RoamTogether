import { sequelize } from "../models/database.js";
import { File, Item } from "../models/items.js";
import { Trip, TripMember } from "../models/trips.js";
import { removeStoredFiles } from "../services/files.js";
import { getTripTimeline } from "./items.js";

function presentTrip(trip, role) {
    return {
        id: trip.Id,
        name: trip.Name,
        destination: trip.Destination,
        start_date: trip.Start_Date,
        end_date: trip.End_Date,
        budget: trip.Budget ?? null,
        timezone: trip.timezone,
        role,
    };
}

function toTripFields(data) {
    return {
        Name: data.name,
        Destination: data.destination,
        Start_Date: data.start_date,
        End_Date: data.end_date,
        Budget: data.budget ?? null,
        timezone: data.timezone,
    };
}

export async function listTrips(req, res) {
    const memberships = await TripMember.findAll({
        where: { UserId: req.userId },
        include: Trip,
        order: [[Trip, "Start_Date", "ASC"]],
    });
    const counts = await TripMember.count({
        attributes: ["TripId"],
        where: { TripId: memberships.map(({ TripId }) => TripId) },
        group: "TripId",
    });
    const memberCounts = new Map(counts.map(({ TripId, count }) => [TripId, count]));

    res.json(
        memberships.map(({ Trip: trip, Role }) => ({
            ...presentTrip(trip, Role),
            member_count: memberCounts.get(trip.Id),
        }))
    );
}

export async function createTrip(req, res) {
    const trip = await sequelize.transaction(async (transaction) => {
        const created = await Trip.create(toTripFields(req.body), { transaction });
        await TripMember.create({ UserId: req.userId, TripId: created.Id, Role: "Admin" }, { transaction });
        return created;
    });
    res.status(201).json(presentTrip(trip, "Admin"));
}

export async function getTrip(req, res) {
    res.json({ ...presentTrip(req.trip, req.role), ...(await getTripTimeline(req.tripId)) });
}

export async function updateTrip(req, res) {
    await req.trip.update(toTripFields(req.body));
    res.json(presentTrip(req.trip, req.role));
}

export async function deleteTrip(req, res) {
    const files = await File.findAll({
        include: { model: Item, where: { TripId: req.tripId }, attributes: [] },
    });
    await req.trip.destroy();
    await removeStoredFiles(files.map((file) => file.File_path));
    res.status(204).end();
}
