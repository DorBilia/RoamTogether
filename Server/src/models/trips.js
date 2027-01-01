import { DataTypes } from "sequelize";
import { sequelize } from "./database.js";
import { User } from "./users.js";

export const Trip = sequelize.define(
    "Trip",
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        Name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        Destination: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        Start_Date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        End_Date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        Budget: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        timezone: {
            type: DataTypes.STRING(64),
            allowNull: false,
        },
    },
    {
        tableName: "trips",
        timestamps: false,
    }
);

export const TripMember = sequelize.define(
    "TripMember",
    {
        UserId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false,
            references: {
                model: User,
                key: "Id",
            },
        },
        TripId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false,
            references: {
                model: Trip,
                key: "Id",
            },
        },
        Role: {
            type: DataTypes.ENUM('Viewer', 'Editor', 'Admin'),
            allowNull: false,
        },
    },
    {
        tableName: "trip_members",
        timestamps: false,
    }
);

User.belongsToMany(Trip, {
    through: TripMember,
    foreignKey: "UserId",
    otherKey: "TripId",
});
Trip.belongsToMany(User, {
    through: TripMember,
    foreignKey: "TripId",
    otherKey: "UserId",
});

User.hasMany(TripMember, { foreignKey: "UserId", onDelete: "CASCADE" });
TripMember.belongsTo(User, { foreignKey: "UserId" });

Trip.hasMany(TripMember, { foreignKey: "TripId", onDelete: "CASCADE" });
TripMember.belongsTo(Trip, { foreignKey: "TripId" });
