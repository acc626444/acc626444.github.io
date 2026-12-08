import { elements } from "./elements.js";
import { state } from "./state.js";
import { formatTime } from "./format.js";

// Status line, loading state, and last-updated time.

export function setStatus(message, statusState = "") {
    elements.dataStatus.textContent = message;
    elements.dataStatus.dataset.state = statusState;
}

export function setLoading(isLoading) {
    state.loading = isLoading;
    elements.dataList.setAttribute("aria-busy", String(isLoading));
    for (const button of document.querySelectorAll("main button")) {
        button.setAttribute("aria-disabled", String(isLoading));
    }
}

export function renderLastUpdated(meta) {
    const time = document.createElement("time");
    time.dateTime = meta.updatedAt;
    time.textContent = formatTime(meta.updatedAt);
    elements.lastUpdated.replaceChildren("Data last updated: ", time);
    if (meta.source === "fixture") {
        elements.lastUpdated.append(" (sample data, not live)");
    }
}