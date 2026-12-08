import { elements } from "./elements.js";
import { formatTime, formatReading, describeStationStatus, describeTags } from "./format.js";

// Draws the station cards, the empty message, and the error message.

export function renderStations(stations) {
    elements.dataList.replaceChildren();
    if (stations.length === 0) {
        elements.dataList.append(createMessagePanel(
            "No stations match this filter.",
            "Try another option, or choose All to see every station.",
        ));
        return;
    }
    for (const station of stations) {
        elements.dataList.append(createStationCard(station));
    }
}

export function renderError(message, onRetry) {
    const panel = createMessagePanel("Station data is unavailable.", message);
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Try again";
    retry.addEventListener("click", onRetry);
    panel.append(retry);
    elements.dataList.replaceChildren(panel);
}

function createStationCard(station) {
    const article = document.createElement("article");
    article.className = `data-card station-${station.status}`;
    article.dataset.stationId = station.id;

    article.append(
        createText("p", `Area: ${station.area}`, "data-topic"),
        createText("p", describeTags(station.tags), "data-topic"),
        createText("h3", station.name),
    );

    const statusText = describeStationStatus(station.status);
    if (statusText) {
        article.append(createText("p", statusText, "station-status"));
    }

    article.append(createReadingList(station.readings));

    const lastReading = station.lastMeasurementAt ? formatTime(station.lastMeasurementAt) : "never";
    article.append(createText("p", `Last reading: ${lastReading}`, "card-meta"));
    return article;
}

function createReadingList(readings) {
    if (readings.length === 0) {
        return createText("p", "No supported measurements.", "note");
    }
    const list = document.createElement("dl");
    list.className = "reading-list";
    for (const reading of readings) {
        const value = createText("dd", formatReading(reading));
        if (reading.value === null) {
            value.className = "reading-unavailable";
        }
        list.append(createText("dt", reading.label), value);
    }
    return list;
}

function createMessagePanel(title, detail) {
    const panel = document.createElement("div");
    panel.className = "message-panel";
    panel.append(createText("p", title, "message-title"), createText("p", detail));
    return panel;
}

function createText(tagName, text, className = "") {
    const element = document.createElement(tagName);
    element.textContent = text;
    if (className) {
        element.className = className;
    }
    return element;
}