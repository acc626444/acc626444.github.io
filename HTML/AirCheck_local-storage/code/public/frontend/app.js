import { fetchStations, StationRequestError } from "./api-client.js";
import { elements } from "./elements.js";
import { GROUP_NAMES } from "./options.js";
import { state, currentFilters, rememberTags } from "./state.js";
import { setStatus, setLoading, renderLastUpdated } from "./status-view.js";
import { renderGroupButtons, renderOptions } from "./filters-view.js";
import { renderStations, renderError } from "./stations-view.js";
import { getSavedView, saveView, clearSavedView } from "./saved-view.js";

// Connects the controls to the server request and the views.

async function loadStations() {
    setLoading(true);
    setStatus("Loading stations…", "loading");
    try {
        const result = await fetchStations(currentFilters());
        showStations(result);
    } catch (error) {
        showError(error);
    } finally {
        setLoading(false);
    }
}

function showStations(result) {
    rememberTags(result.data);
    renderOptions(selectFilter);
    renderStations(result.data);
    renderLastUpdated(result.meta);

    const count = result.data.length;
    if (count === 0) {
        setStatus("No stations match this filter.", "empty");
    } else {
        setStatus(`Showing ${count} ${count === 1 ? "station" : "stations"}.`, "success");
    }
}

function showError(error) {
    console.error(error);
    const message = error instanceof StationRequestError
        ? error.message
        : "Something went wrong while showing the stations.";
    renderError(message, retry);
    setStatus(`Could not load stations. ${message}`, "error");
}

function selectGroup(group) {
    if (state.loading) return;
    state.group = group;
    state.filter = null;
    renderGroupButtons();
    renderOptions(selectFilter);
    if (group === "all") {
        loadStations();
    } else {
        setStatus(`Choose ${GROUP_NAMES[group]} to filter the stations.`);
    }
}

function selectFilter(value) {
    if (state.loading) return;
    state.filter = value;
    renderOptions(selectFilter);
    loadStations();
}

function refresh() {
    if (state.loading) return;
    loadStations();
}

function retry() {
    if (state.loading) return;
    elements.refreshButton.focus();
    loadStations();
}

function save() {
    if (state.loading) return;
    if (saveView(state.group, state.filter)) {
        setStatus("Saved this view as your default.", "success");
    } else {
        setStatus("Your browser blocked saving this view.", "error");
    }
}

function clear() {
    if (state.loading) return;
    clearSavedView();
    setStatus("Saved view cleared.");
}

function start() {
    for (const button of elements.groupButtons) {
        button.addEventListener("click", () => selectGroup(button.dataset.group));
    }
    elements.refreshButton.addEventListener("click", refresh);
    elements.saveButton.addEventListener("click", save);
    elements.clearButton.addEventListener("click", clear);

    const savedView = getSavedView();
    if (savedView) {
        state.group = savedView.group;
        state.filter = savedView.filter;
    }
    renderGroupButtons();
    renderOptions(selectFilter);
    loadStations();
}

start();