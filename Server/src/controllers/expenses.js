import { UniqueConstraintError } from "sequelize";
import { Expense } from "../models/expenses.js";
import { Item, ItemType } from "../models/items.js";
import { summarizeBudget } from "../services/budget.js";
import { convertToAgorot, getRate, SUPPORTED_CURRENCIES } from "../services/rates.js";
import { createHttpError } from "./auth.js";
import { assertItemType } from "./items.js";

function presentExpense(expense, agorot) {
    return {
        id: expense.Id,
        item_type_id: expense.type,
        item_id: expense.item ?? null,
        amount: expense.amount,
        currency: expense.currency,
        amount_ils: agorot / 100,
        description: expense.description ?? null,
    };
}

async function findTripExpense(req) {
    const { expenseId } = req.params;
    const expense = /^\d+$/.test(expenseId)
        ? await Expense.findOne({ where: { Id: expenseId, TripId: req.tripId } })
        : null;
    if (!expense) {
        throw createHttpError(404, "Expense not found");
    }
    return expense;
}

export async function getCurrencyRate(req, res) {
    const { currency } = req.params;
    if (!SUPPORTED_CURRENCIES.has(currency)) {
        throw createHttpError(404, "Unsupported currency");
    }
    res.json({ currency, rate: await getRate(currency) });
}

export async function listExpenses(req, res) {
    const [expenses, types] = await Promise.all([
        Expense.findAll({ where: { TripId: req.tripId }, order: [["Id", "ASC"]] }),
        ItemType.findAll({ order: ["Id"] }),
    ]);
    const agorot = await convertToAgorot(expenses);

    const totals = new Map();
    expenses.forEach(({ type }, i) => totals.set(type, (totals.get(type) ?? 0) + agorot[i]));

    res.json({
        expenses: expenses.map((expense, i) => presentExpense(expense, agorot[i])),
        categories: types
            .filter(({ Id }) => totals.has(Id))
            .map(({ Id, description }) => ({
                item_type_id: Id,
                description,
                total: totals.get(Id) / 100,
            })),
        ...summarizeBudget(req.trip.Budget, agorot),
    });
}

export async function createExpense(req, res) {
    const { item_type_id, item_id, amount, currency, description } = req.body;
    await assertItemType(item_type_id);
    if (item_id != null && !(await Item.findOne({ where: { Id: item_id, TripId: req.tripId } }))) {
        throw createHttpError(400, "Item does not belong to this trip");
    }

    const [agorot] = await convertToAgorot([{ amount, currency }]);
    try {
        const expense = await Expense.create({
            TripId: req.tripId,
            type: item_type_id,
            item: item_id,
            amount,
            currency,
            description,
        });
        res.status(201).json(presentExpense(expense, agorot));
    } catch (err) {
        if (err instanceof UniqueConstraintError) {
            throw createHttpError(400, "Item already has an expense");
        }
        throw err;
    }
}

export async function updateExpense(req, res) {
    const expense = await findTripExpense(req);
    const { item_type_id, amount, currency, description } = req.body;
    await assertItemType(item_type_id);

    const [agorot] = await convertToAgorot([{ amount, currency }]);
    await expense.update({ type: item_type_id, amount, currency, description: description ?? null });
    res.json(presentExpense(expense, agorot));
}

export async function deleteExpense(req, res) {
    const expense = await findTripExpense(req);
    await expense.destroy();
    res.status(204).end();
}
