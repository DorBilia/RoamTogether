import { sequelize } from "../models/database.js";
import { Expense } from "../models/expenses.js";
import { File, Item, ItemType } from "../models/items.js";
import { findConflicts } from "../services/conflicts.js";
import { originalFileName, removeStoredFiles, UPLOAD_DIR } from "../services/files.js";
import { toUtcRange, utcToLocal } from "../services/time.js";
import { createHttpError } from "./auth.js";

function presentItem(item) {
    return {
        id: item.Id,
        trip_id: item.TripId,
        item_type_id: item.ItemTypeId,
        title: item.Title,
        description: item.Description,
        start_utc: item.start_utc,
        end_utc: item.end_utc,
        start_local: utcToLocal(item.start_utc, item.start_tz),
        start_tz: item.start_tz,
        end_local: utcToLocal(item.end_utc, item.end_tz),
        end_tz: item.end_tz,
        price: item.Expense?.amount ?? null,
        currency: item.Expense?.currency ?? null,
        files: item.Files.map((file) => ({ id: file.Id, name: originalFileName(file.File_path) })),
    };
}

export async function getTripTimeline(tripId) {
    const items = await Item.findAll({
        where: { TripId: tripId },
        include: [Expense, File],
        order: [["start_utc", "ASC"], ["end_utc", "ASC"]],
    });
    return { items: items.map(presentItem), conflicts: findConflicts(items) };
}

export async function getItemWithConflicts(tripId, itemId) {
    const { items, conflicts } = await getTripTimeline(tripId);
    return {
        item: items.find(({ id }) => id === itemId),
        conflicts: conflicts.filter(({ item_ids }) => item_ids.includes(itemId)),
    };
}

export async function assertItemType(itemTypeId) {
    if (!(await ItemType.findByPk(itemTypeId))) {
        throw createHttpError(400, "Unknown item type");
    }
}

async function toItemFields(data) {
    await assertItemType(data.item_type_id);
    return {
        ItemTypeId: data.item_type_id,
        Title: data.title,
        Description: data.description ?? null,
        ...toUtcRange(data),
    };
}

export async function saveNewItem(tripId, data, transaction) {
    const item = await Item.create({ TripId: tripId, ...(await toItemFields(data)) }, { transaction });
    if (data.price != null) {
        await Expense.create(
            {
                TripId: tripId,
                type: data.item_type_id,
                item: item.Id,
                amount: data.price,
                currency: data.currency,
                description: data.title,
            },
            { transaction }
        );
    }
    return item;
}

async function findTripItem(req) {
    const { itemId } = req.params;
    const item = /^\d+$/.test(itemId)
        ? await Item.findOne({ where: { Id: itemId, TripId: req.tripId }, include: [Expense, File] })
        : null;
    if (!item) {
        throw createHttpError(404, "Item not found");
    }
    return item;
}

export async function listItemTypes(req, res) {
    const types = await ItemType.findAll({ order: ["Id"] });
    res.json(types.map(({ Id, description }) => ({ id: Id, description })));
}

export async function createItem(req, res) {
    const item = await sequelize.transaction((transaction) => saveNewItem(req.tripId, req.body, transaction));
    res.status(201).json(await getItemWithConflicts(req.tripId, item.Id));
}

export async function updateItem(req, res) {
    const item = await findTripItem(req);
    const fields = await toItemFields(req.body);
    const { item_type_id: type, price, currency, title } = req.body;
    const oldTitle = item.Title;

    await sequelize.transaction(async (transaction) => {
        await item.update(fields, { transaction });

        if (price == null) {
            await item.Expense?.destroy({ transaction });
        } else if (item.Expense) {
            const description = item.Expense.description === oldTitle ? title : item.Expense.description;
            await item.Expense.update({ type, amount: price, currency, description }, { transaction });
        } else {
            await Expense.create(
                { TripId: req.tripId, type, item: item.Id, amount: price, currency, description: title },
                { transaction }
            );
        }
    });

    res.json(await getItemWithConflicts(req.tripId, item.Id));
}

export async function deleteItem(req, res) {
    const item = await findTripItem(req);

    await sequelize.transaction(async (transaction) => {
        await item.Expense?.destroy({ transaction });
        await item.destroy({ transaction });
    });
    await removeStoredFiles(item.Files.map((file) => file.File_path));

    res.status(204).end();
}

export async function uploadItemFile(req, res) {
    try {
        const file = await File.create({ File_path: req.file.filename, ItemId: req.item.Id });
        res.status(201).json({ id: file.Id, file_path: file.File_path });
    } catch (err) {
        await removeStoredFiles([req.file.filename]);
        throw err;
    }
}

export function downloadFile(req, res, next) {
    const storedName = req.storedFile.File_path;
    res.download(storedName, originalFileName(storedName), { root: UPLOAD_DIR }, (err) => {
        if (err && !res.headersSent) {
            next(err.status === 404 ? createHttpError(404, "File not found") : err);
        }
    });
}

export async function deleteFile(req, res) {
    await req.storedFile.destroy();
    await removeStoredFiles([req.storedFile.File_path]);
    res.status(204).end();
}
