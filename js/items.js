import { todayString } from "./dates.js";

export function addItem(board, item) {
    if (!item.title || item.title.trim() === "") {
        return null;
    }
    item.id = crypto.randomUUID();
    board.items.push(item);
    return item;
}

export function findItem(board, id) {
    for (const item of board.items) {
        if (item.id === id) {
            return item;
        }
    }
    return null;
}

export function markMade(item) {
    item.lastMade = todayString();
}

export function updateItem(item, changes) {
    if (!changes.title || changes.title.trim() === "") {
        return null;
    }
    item.title = changes.title;
    item.tags = changes.tags;
    item.ingredients = changes.ingredients;
    item.lastMade = changes.lastMade;
    item.link = changes.link;
    return item;
}

export function deleteItem(board, item) {
    const index = board.items.indexOf(item);
    if (index === -1) {
        return;
    }
    board.items.splice(index, 1);
}