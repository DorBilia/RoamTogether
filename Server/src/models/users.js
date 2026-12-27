import { DataTypes } from "sequelize";
import { sequelize } from "./database.js";

export const User = sequelize.define(
    "User",
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        Email: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
        PasswordHash: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
    },
    {
        tableName: "users",
        timestamps: false,
    }
);

export const Token = sequelize.define(
    "Token",
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        SignedToken: {
            type: DataTypes.STRING(255),
            allowNull: false,
        }
    },
    {
        tableName: "tokens",
        timestamps: false,
    }
);

