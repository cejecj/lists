import { todayString } from "./dates.js";

export function exportBackup(data) {
    const text = JSON.stringify(data, null, 2);
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `lists-backup-${todayString()}}.json`;
    link.click();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}

export async function readBackupFile(file) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.boards) || parsed.boards.length === 0) {
        throw new Error("Not a Lists backup");
    }
    return parsed;
}