import { FLIGHT_TYPE_ID } from "../models/items.js";

class EndTimeHeap {
    items = [];

    get min() {
        return this.items[0];
    }

    push(item) {
        const { items } = this;
        let i = items.push(item) - 1;
        while (i > 0) {
            const parent = (i - 1) >> 1;
            if (items[parent].end_utc <= items[i].end_utc) break;
            [items[parent], items[i]] = [items[i], items[parent]];
            i = parent;
        }
    }

    pop() {
        const { items } = this;
        const last = items.pop();
        if (items.length === 0) return;

        items[0] = last;
        let i = 0;
        while (true) {
            const left = 2 * i + 1;
            const right = left + 1;
            let smallest = i;
            if (left < items.length && items[left].end_utc < items[smallest].end_utc) smallest = left;
            if (right < items.length && items[right].end_utc < items[smallest].end_utc) smallest = right;
            if (smallest === i) break;
            [items[smallest], items[i]] = [items[i], items[smallest]];
            i = smallest;
        }
    }
}

function describeConflict(first, second, minutes) {
    return first.ItemTypeId === FLIGHT_TYPE_ID
        ? `${second.Title} מתחיל לפני הנחיתה`
        : `${first.Title} ו-${second.Title} חופפים ב-${minutes} דקות`;
}

// Sweep line, O(n log n + k)
export function findConflicts(items) {
    const sorted = [...items].sort((a, b) => a.start_utc - b.start_utc || a.end_utc - b.end_utc);
    const active = new EndTimeHeap();
    const conflicts = [];

    for (const item of sorted) {
        while (active.min && active.min.end_utc <= item.start_utc) {
            active.pop();
        }

        for (const other of active.items) {
            const overlapMs = Math.min(other.end_utc, item.end_utc) - item.start_utc;
            const minutes = Math.round(overlapMs / 60000);
            conflicts.push({
                item_ids: [other.Id, item.Id],
                overlap_minutes: minutes,
                message: describeConflict(other, item, minutes),
            });
        }

        active.push(item);
    }

    return conflicts;
}
