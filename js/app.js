import { loadData, saveData } from "./storage.js";
import { addItem, markMade, updateItem, deleteItem } from "./items.js";
import { exportBackup, readBackupFile } from "./backup.js";
import { renderList } from "./views/list.js";
import { spin } from "./behaviors/spin.js";
import { sortByRotation } from "./behaviors/rotation.js";

const data = loadData();

if (data.boards.length === 0) {
    data.boards.push({ 
        id: "dinners",
        name: "Dinners",
        items: [
            { id: "d1", title: "Chana masala", tags: ["shared", "weeknight"], lastMade: "2026-11-12" },
            { id: "d2", title: "Jollof rice", tags: ["shared"], lastMade: "2026-10-30" },
            { id: "d3", title: "Soba noodles", tags: ["solo", "weeknight"], lastMade: "2026-11-20" }
        ] 
    });
    saveData(data);
}

let board = data.boards[0];
const container = document.getElementById("app");
const addButton = document.getElementById("add-button");
const form = document.getElementById("add-form");
const cancelButton = document.getElementById("cancel-button");
const titleInput = form.elements.title;
const spinButton = document.getElementById("spin-button");
const spinResult = document.getElementById("spin-result");
const spinMadeItButton = document.getElementById("spin-made-it");
const sortSelect = document.getElementById("sort-select");
const formTitle = document.getElementById("form-title");
const deleteButton = document.getElementById("delete-button");
const exportButton = document.getElementById("export-button");
const importButton = document.getElementById("import-button");
const importInput = document.getElementById("import-input");

let currentPick = null;
let editingItem = null;

render();

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js");
}

addButton.addEventListener("click", () => {
    openForm(null);
});

cancelButton.addEventListener("click", () => {
    closeForm();
});

deleteButton.addEventListener("click", () => {
    if (!confirm(`Delete "${editingItem.title}"?`)) {
        return;
    }
    if (currentPick === editingItem) {
        clearSpin();
    }
    deleteItem(board, editingItem);
    saveData(data);
    render();
    closeForm();
})

titleInput.addEventListener("input", () => {
    titleInput.setCustomValidity("");
});

spinButton.addEventListener("click", () => {
    const pick = spin(board.items);
    if (pick === null) {
        spinResult.textContent = "Add some items first";
        spinMadeItButton.hidden = true;
        return;
    }
    currentPick = pick;
    spinResult.textContent = pick.title;
    spinMadeItButton.hidden = false;
});

spinMadeItButton.addEventListener("click", () => {
    handleMadeIt(currentPick);
    clearSpin();
});

sortSelect.addEventListener("change", () => {
    render();
});

exportButton.addEventListener("click", () => {
    exportBackup(data);
});

importButton.addEventListener("click", () => {
    importInput.click();
});

importInput.addEventListener("change", async () => {
    const file = importInput.files[0];
    importInput.value = "";
    if (!file) {
        return;
    }

    let imported;
    try {
        imported = await readBackupFile(file);
    } catch (error) {
        console.error(error);
        alert("Couldn't import: that file isn't a valid Lists backup.");
        return;
    }

    if (!confirm("Replace all your current data with this backup?")) {
        return;
    }

    data.boards = imported.boards;
    board = data.boards[0];
    saveData(data);
    closeForm();
    clearSpin();
    render();
});

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    if (title === "") {
        titleInput.setCustomValidity("Entry name must be valid");
        titleInput.reportValidity();
        return;
    }

    const fields = {
        title: title,
        tags: parseList(form.elements.tags.value),
        ingredients: parseList(form.elements.ingredients.value),
        lastMade: form.elements.lastMade.value || null,
        link: form.elements.link.value.trim() || null
    };

    if (editingItem === null) {
        addItem(board, fields);
    } else {
        updateItem(editingItem, fields);
    }

    saveData(data);
    render();
    closeForm();
});

function render() {
    let items = board.items;
    if (sortSelect.value === "rotation") {
        items = sortByRotation(board.items);
    }
    renderList(board, items, container, {
        onMadeIt: handleMadeIt,
        onEdit: openForm
    });
}

function handleMadeIt(item) {
    markMade(item);
    saveData(data);
    render();
}

function openForm(item) {
    editingItem = item;
    if (item === null) {
        formTitle.textContent = "add item";
        deleteButton.hidden = true;
    } else {
        formTitle.textContent = "Edit item";
        titleInput.value = item.title;
        form.elements.tags.value = (item.tags || []).join(", ");
        form.elements.ingredients.value = (item.ingredients || []).join(", ");
        form.elements.lastMade.value = item.lastMade || "";
        form.elements.link.value = item.link || "";
        deleteButton.hidden = false;
    }
    form.hidden = false;
    addButton.hidden = true;
    form.scrollIntoView();
}

function closeForm() {
    titleInput.setCustomValidity("");
    form.reset();
    form.hidden = true;
    addButton.hidden = false;
    editingItem = null;
}

function clearSpin() {
    spinResult.textContent = "";
    spinMadeItButton.hidden = true;
    currentPick = null;
}

function parseList(text) {
    const result = [];
    for (const part of text.split(",")) {
        const trimmed = part.trim();
        if (trimmed !=="") {
            result.push(trimmed);
        }
    }
    return result;
}