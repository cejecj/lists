import { daysSince } from "../dates.js";

export function sortByRotation(items) {
    const copy = items.slice();
    copy.sort(compareRotation);
    return copy;
}

function compareRotation(a, b) {
    const daysA = rotationDays(a);
    const daysB = rotationDays(b);
    if (daysA > daysB) {
        return -1;
    }
    if (daysA < daysB) {
        return 1;
    }
    return 0;
}

function rotationDays(item) {
    if (!item.lastMade) {
        return Infinity;
    }
    return daysSince(item.lastMade);
}