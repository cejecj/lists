const STORAGE_KEY = "lists-data";

export function loadData() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
        return { boards: [] };
    }
    return JSON.parse(saved);
}

export function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}