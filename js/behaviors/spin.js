import { daysSince } from "../dates.js";

const MAX_WEIGHT = 30;

export function spin(items) {
    if (items.length === 0) {
        return null;
    }

    let total = 0;
    for (const item of items) {
        total = total + getWeight(item);
    }

    let ticket = Math.random() * total;
    for (const item of items) {
        ticket = ticket - getWeight(item);
        if (ticket < 0) {
            return item;
        }
    }

    return items[items.length - 1];
}

function getWeight(item) {
    if (!item.lastMade) {
        return MAX_WEIGHT;
    }
    const days = daysSince(item.lastMade);
    return Math.min(Math.max(days, 1), MAX_WEIGHT);
}