import { DataTypes } from "sequelize";
import { sequelize } from "./database.js";
import { Item, ItemType } from "./items.js";

export const Expense = sequelize.define(
    "Expense",
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        type: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: ItemType,
                key: "Id",
            },
        },
        item: {
            type: DataTypes.INTEGER,
            allowNull: true,
            unique: true,
            references: {
                model: Item,
                key: "Id",
            },
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        currency: {
            type: DataTypes.STRING(3),
            allowNull: false,
        },
    },
    {
        tableName: "expenses",
        timestamps: false,
    }
);

ItemType.hasMany(Expense, { foreignKey: "type", onDelete: "RESTRICT" });
Expense.belongsTo(ItemType, { foreignKey: "type", onDelete: "RESTRICT" });

Item.hasOne(Expense, { foreignKey: "item", onDelete: "SET NULL" });
Expense.belongsTo(Item, { foreignKey: "item" });
