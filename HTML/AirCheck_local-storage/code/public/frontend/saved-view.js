import { GROUPS, isValidOption } from "./options.js";

// Saves and restores the chosen view in localStorage.

const STORAGE_KEY = "savedSensorFilter";

export function getSavedView() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        const validGroup = saved?.group === "all" || GROUPS.includes(saved?.group);
        if (!validGroup) return null;
        const filter = isValidOption(saved.group, saved.filter) ? saved.filter : null;
        return { group: saved.group, filter };
    } catch {
        return null;
    }
}

export function saveView(group, filter) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ group, filter }));
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

export function clearSavedView() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error(error);
    }
}