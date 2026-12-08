// Requests station data from AirCheck's own server.
// The browser never calls openSenseMap directly.

export class StationRequestError extends Error { }


export async function fetchStations(filters = {}) {
    const params = new URLSearchParams();
    for (const [name, value] of Object.entries(filters)) {
        if (value) {
            params.set(name, value);
        }
    }
    const query = params.toString();
    const url = query ? `/api/stations?${query}` : "/api/stations";

    let response;
    try {
        response = await fetch(url, { headers: { Accept: "application/json" } });
    } catch {
        throw new StationRequestError("Could not reach the AirCheck server. Check your connection and try again.");
    }

    const body = await readJson(response);

    if (!response.ok) {
        // Use the server's safe error message when there is one
        const message = typeof body?.error?.message === "string"
            ? body.error.message
            : `The server returned status ${response.status}.`;
        throw new StationRequestError(message);
    }
    if (!isValidStationResponse(body)) {
        throw new StationRequestError("The server sent data in an unexpected format.");
    }
    return body;
}

async function readJson(response) {
    try {
        return await response.json();
    } catch {
        return null;
    }
}

// Checks the parts of the response contract the interface relies on
function isValidStationResponse(body) {
    return (
        typeof body === "object" && body !== null &&
        Array.isArray(body.data) &&
        typeof body.meta?.updatedAt === "string" &&
        (body.meta.source === "live" || body.meta.source === "fixture") &&
        body.data.every(isValidStation)
    );
}

function isValidStation(station) {
    return (
        typeof station?.id === "string" &&
        typeof station.name === "string" &&
        typeof station.area === "string" &&
        Array.isArray(station.tags) &&
        typeof station.status === "string" &&
        Array.isArray(station.readings) &&
        station.readings.every(isValidReading)
    );
}

function isValidReading(reading) {
    return (
        typeof reading?.label === "string" &&
        typeof reading.unit === "string" &&
        (reading.value === null || typeof reading.value === "number") &&
        typeof reading.status === "string"
    );
}
