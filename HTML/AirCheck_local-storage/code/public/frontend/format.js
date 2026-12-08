// Turns station data into display text.

export function formatTime(isoString) {
    return new Date(isoString).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function formatReading(reading) {
    if (reading.status === "missing") return "Unavailable (no reading)";
    if (reading.status === "invalid") return "Unavailable (invalid reading)";
    const text = `${reading.value} ${reading.unit}`;
    return reading.status === "stale" ? `${text} (over 24 hours old)` : text;
}

export function describeStationStatus(status) {
    if (status === "stale") return "Stale: no new readings in over 24 hours.";
    if (status === "no-data") return "Not reporting: no readings available.";
    return "";
}

export function describeTags(tags) {
    if (tags.length === 0) return "No tags";
    return `${tags.length === 1 ? "Tag" : "Tags"}: ${tags.join(", ")}`;
}