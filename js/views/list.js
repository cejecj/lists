import { daysSince } from "../dates.js";

export function renderList(board, items, container, handlers) {
    container.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = board.name;
    container.append(heading);

    const list = document.createElement("ul");

    for (const item of items) {
        const row = document.createElement("li");

        const info = document.createElement("div");
        info.className = "item-info";

        let title;
        if (item.link && isWebLink(item.link)) {
            title = document.createElement("a");
            title.href = item.link;
            title.target = "_blank";
            title.rel = "noopener";
        } else {
            title = document.createElement("span");
        }
        title.textContent = item.title;

        const meta = document.createElement("small");
        meta.textContent = lastMadeLabel(item);

        info.append(title, meta);

        const button = document.createElement("button");
        button.textContent = "Made it";
        button.addEventListener("click", () => {
            handlers.onMadeIt(item);
        });

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            handlers.onEdit(item);
        })

        row.append(title, button, editButton);
        list.append(row);
    }

    container.append(list);
}

function lastMadeLabel(item) {
    if (!item.lastMade) {
        return "Never made";
    }
    const days = daysSince(item.lastMade);
    if (days <= 0) {
        return "Made today";
    }
    if (days === 1) {
        return "Made yesterday";
    }
    return `Made ${days} days ago`;
}

function isWebLink(text) {
    return text.startsWith("https://") || text.startsWith("http://");
}