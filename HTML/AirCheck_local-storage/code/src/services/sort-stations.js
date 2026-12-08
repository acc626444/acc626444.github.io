const STATUS_ORDER = { ok: 0, stale: 1, "no-data": 2 };

export function sortStations(stations) {
    return [...stations].sort((a, b) =>
        statusRank(a) - statusRank(b) || newestFirst(a, b),
    );
}

function statusRank(station) {
    return STATUS_ORDER[station.status] ?? 3;
}

// Stations with no lastMeasurementAt (null) go last within their group
function newestFirst(a, b) {
    const timeA = a.lastMeasurementAt ? Date.parse(a.lastMeasurementAt) : -Infinity;
    const timeB = b.lastMeasurementAt ? Date.parse(b.lastMeasurementAt) : -Infinity;
    if (timeA === timeB) return 0;
    return timeB > timeA ? 1 : -1;
}