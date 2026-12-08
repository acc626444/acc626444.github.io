const ACTIVE_WITHIN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function keepActiveStations(stations, referenceTime) {
    return stations.filter(
        (station) =>
            station.status !== "no-data" &&
            referenceTime - Date.parse(station.lastMeasurementAt) <= ACTIVE_WITHIN_MS,
    );
}
