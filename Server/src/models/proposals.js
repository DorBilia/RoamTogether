import { DataTypes } from "sequelize";
import { sequelize } from "./database.js";
import { Trip } from "./trips.js";
import { User } from "./users.js";

export const Proposal = sequelize.define(
    "Proposal",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        trip_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Trip,
                key: "Id",
            },
        },
        created_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: User,
                key: "Id",
            },
        },
        title: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        start_utc: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        end_utc: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        start_tz: {
            type: DataTypes.STRING(64),
            allowNull: false,
        },
        est_price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        currency: {
            type: DataTypes.STRING(3),
            allowNull: true,
        },
        // "passed" is not stored: it depends on the current votes and members
        status: {
            type: DataTypes.ENUM("open", "approved"),
            allowNull: false,
            defaultValue: "open",
        },
    },
    {
        tableName: "proposals",
        timestamps: false,
    }
);

export const Vote = sequelize.define(
    "Vote",
    {
        proposal_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false,
            references: {
                model: Proposal,
                key: "id",
            },
        },
        user_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false,
            references: {
                model: User,
                key: "Id",
            },
        },
        value: {
            type: DataTypes.TINYINT,
            allowNull: false,
        },
    },
    {
        tableName: "votes",
        timestamps: false,
    }
);

Trip.hasMany(Proposal, { foreignKey: "trip_id", onDelete: "CASCADE" });
Proposal.belongsTo(Trip, { foreignKey: "trip_id" });

User.hasMany(Proposal, { foreignKey: "created_by", onDelete: "CASCADE" });
Proposal.belongsTo(User, { foreignKey: "created_by" });

Proposal.hasMany(Vote, { foreignKey: "proposal_id", onDelete: "CASCADE" });
Vote.belongsTo(Proposal, { foreignKey: "proposal_id" });

User.hasMany(Vote, { foreignKey: "user_id", onDelete: "CASCADE" });
Vote.belongsTo(User, { foreignKey: "user_id" });
