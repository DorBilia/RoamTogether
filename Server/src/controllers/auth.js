import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UniqueConstraintError } from "sequelize";
import { TripMember } from "../models/trips.js";
import { User } from "../models/users.js";

const SALT_ROUNDS = 10;
const ROLE_LEVELS = Object.freeze({
    Viewer: 1,
    Editor: 2,
    Admin: 3,
});

export function createHttpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}



export function signToken(userId) {
    const isValidNumber = typeof userId === "number" && Number.isInteger(userId) && userId >= 0;

    if (!isValidNumber) {
        throw new Error("A valid userId is required to sign a token");
    }

    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN;
    if (!expiresIn || !secret) {
        throw new Error("JWT environment variables is not configured");
    }

    return jwt.sign({ userId }, secret, {
        expiresIn: expiresIn
    });
}


export function decodeToken(token) {
    if (typeof token !== "string") {
        throw createHttpError(401, "Authentication token is required");
    }

    const rawToken = token.replace(/^Bearer\s+/i, "").trim();
    if (!rawToken) {
        throw createHttpError(401, "Authentication token is required");
    }

    const secret = process.env.JWT_SECRET;
    let decoded;
    try {
        decoded = jwt.verify(rawToken, secret);
    } catch (err) {
        const message =
            err.name === "TokenExpiredError"
                ? "Authentication token has expired"
                : "Invalid authentication token";
        throw createHttpError(401, message);
    }

    const isValidUserId =
        decoded &&
        typeof decoded === "object" &&
        typeof decoded.userId === "number" &&
        Number.isInteger(decoded.userId) &&
        decoded.userId >= 0;

    if (!isValidUserId) {
        throw createHttpError(401, "Invalid token payload");
    }

    return decoded;
}


export async function checkRole(token, tripId, requiredRole) {
    const requiredLevel = ROLE_LEVELS[requiredRole];
    if (!requiredLevel) {
        throw new Error(`Invalid required role: ${requiredRole}`);
    }



    const { userId } = decodeToken(token);

    const membership = await TripMember.findOne({
        where: {
            UserId: userId,
            TripId: tripId,
        },
        attributes: ["Role"],
    });

    const userLevel = membership ? ROLE_LEVELS[membership.Role] : 0;
    if (!userLevel || userLevel < requiredLevel) {
        throw createHttpError(403, "Insufficient permissions for this trip");
    }

    return membership.Role;
}


export function requireViewer(token, tripId) {
    return checkRole(token, tripId, "Viewer");
}


export function requireEditor(token, tripId) {
    return checkRole(token, tripId, "Editor");
}


export function requireAdmin(token, tripId) {
    return checkRole(token, tripId, "Admin");
}


export async function signup(req, res) {
    const { email, password } = req.body;
    const PasswordHash = await bcrypt.hash(password, SALT_ROUNDS);

    try {
        const user = await User.create({ Email: email, PasswordHash });
        res.status(201).json({ id: user.Id, email: user.Email });
    } catch (err) {
        if (err instanceof UniqueConstraintError) {
            throw createHttpError(400, "Email is already registered");
        }
        throw err;
    }
}


export async function login(req, res) {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { Email: email } });

    if (!user || !(await bcrypt.compare(password, user.PasswordHash))) {
        throw createHttpError(401, "Invalid email or password");
    }

    res.json({ token: signToken(user.Id), id: user.Id, email: user.Email });
}
