// Keeps only stations that match every given filter. null means "don't filter on this".
export function filterStations(stations, { area, tag, sensor }) {
    return stations.filter((station) =>
        (area === null || station.area === area) &&
        (tag === null || station.tags.includes(tag)) &&
        (sensor === null || station.readings.some((reading) => reading.phenomenon === sensor)),
    );
}