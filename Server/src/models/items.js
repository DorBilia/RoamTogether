import { DataTypes } from "sequelize";
import { sequelize } from "./database.js";
import { Trip } from "./trips.js";

export const ItemType = sequelize.define(
    "ItemType",
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        description: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
    },
    {
        tableName: "item_types",
        timestamps: false,
    }
);

export const Item = sequelize.define(
    "Item",
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        TripId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Trip,
                key: "Id",
            },
        },
        ItemTypeId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: ItemType,
                key: "Id",
            },
        },
        Title: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        Description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        Time: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        tableName: "items",
        timestamps: false,
    }
);

export const File = sequelize.define(
    "File",
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        File_path: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        ItemId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Item,
                key: "Id",
            },
        },
    },
    {
        tableName: "files",
        timestamps: false,
    }
);

Trip.hasMany(Item, { foreignKey: "TripId", onDelete: "CASCADE" });
Item.belongsTo(Trip, { foreignKey: "TripId" });

ItemType.hasMany(Item, { foreignKey: "ItemTypeId", onDelete: "RESTRICT" });
Item.belongsTo(ItemType, { foreignKey: "ItemTypeId", onDelete: "RESTRICT" });

Item.hasMany(File, { foreignKey: "ItemId", onDelete: "CASCADE" });
File.belongsTo(Item, { foreignKey: "ItemId" });
