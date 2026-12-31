import { UniqueConstraintError } from "sequelize";
import { sequelize } from "../models/database.js";
import { TripMember } from "../models/trips.js";
import { User } from "../models/users.js";
import { createHttpError } from "./auth.js";

function presentMember(member, user) {
    return { userId: user.Id, email: user.Email, role: member.Role };
}

function assertCanManage(requesterRole, targetRole) {
    if (targetRole === "Admin" && requesterRole !== "Admin") {
        throw createHttpError(403, "Only an admin can manage admins");
    }
}

async function changeMember(req, change) {
    await sequelize.transaction(async (transaction) => {
        // Locking the trip's members keeps concurrent requests from removing the last admin
        const members = await TripMember.findAll({
            where: { TripId: req.tripId },
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        const member = members.find(({ UserId }) => String(UserId) === req.params.userId);
        if (!member) {
            throw createHttpError(404, "Member not found");
        }
        assertCanManage(req.role, member.Role);

        const isLastAdmin = member.Role === "Admin" && members.filter(({ Role }) => Role === "Admin").length === 1;
        await change(member, isLastAdmin, transaction);
    });
}

function assertNotLastAdmin(isLastAdmin) {
    if (isLastAdmin) {
        throw createHttpError(403, "The trip must have at least one admin");
    }
}

export async function listMembers(req, res) {
    const members = await TripMember.findAll({
        where: { TripId: req.tripId },
        include: User,
        order: [["UserId", "ASC"]],
    });
    res.json(members.map((member) => presentMember(member, member.User)));
}

export async function addMember(req, res) {
    const { email, role } = req.body;
    assertCanManage(req.role, role);

    const user = await User.findOne({ where: { Email: email } });
    if (!user) {
        throw createHttpError(404, "User not found");
    }

    try {
        const member = await TripMember.create({ UserId: user.Id, TripId: req.tripId, Role: role });
        res.status(201).json(presentMember(member, user));
    } catch (err) {
        if (err instanceof UniqueConstraintError) {
            throw createHttpError(409, "User is already a member of this trip");
        }
        throw err;
    }
}

export async function updateMemberRole(req, res) {
    const { role } = req.body;
    assertCanManage(req.role, role);

    await changeMember(req, async (member, isLastAdmin, transaction) => {
        assertNotLastAdmin(isLastAdmin && role !== "Admin");
        await member.update({ Role: role }, { transaction });
    });

    const user = await User.findByPk(req.params.userId);
    res.json({ userId: user.Id, email: user.Email, role });
}

export async function removeMember(req, res) {
    await changeMember(req, async (member, isLastAdmin, transaction) => {
        assertNotLastAdmin(isLastAdmin);
        await member.destroy({ transaction });
    });
    res.status(204).end();
}
