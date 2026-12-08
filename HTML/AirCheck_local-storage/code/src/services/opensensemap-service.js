import { AppError } from "../errors/app-error.js";
import { transformBoxes } from "./transform-boxes.js";
import { keepActiveStations } from "./active-stations.js";

export function createOpenSenseMapService({ baseUrl, timeoutMs, search, fetchFn = fetch, now = () => new Date() }) {
    return {
        async getStations() {
            const referenceTime = now();
            const url = buildBoxesUrl(baseUrl, search);
            const response = await requestBoxes(url, timeoutMs, fetchFn);
            const body = await readJson(response, timeoutMs);
            return {
                stations: keepActiveStations(transformBoxes(body, referenceTime), referenceTime),
                updatedAt: referenceTime.toISOString(),
                source: "live",
            };
        },
    };
}

export function buildBoxesUrl(baseUrl, search) {
    const url = new URL(`${baseUrl}/boxes`);
    url.search = new URLSearchParams({
        near: `${search.lng},${search.lat}`,
        maxDistance: String(search.radiusMeters),
        full: "true",
    }).toString();
    return url;
}

async function requestBoxes(url, timeoutMs, fetchFn) {
    let response;
    try {
        response = await fetchFn(url, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(timeoutMs),
        });
    } catch (error) {
        throw networkError(error, timeoutMs);
    }

    if (!response.ok) {
        console.error(`[PROVIDER_ERROR] openSenseMap returned status ${response.status}`);
        throw new AppError(502, "PROVIDER_ERROR", "The sensor data service returned an error.");
    }
    return response;
}

async function readJson(response, timeoutMs) {
    try {
        return await response.json();
    } catch (error) {
        if (isTimeout(error)) {
            throw networkError(error, timeoutMs);
        }
        console.error("[INVALID_PROVIDER_RESPONSE] openSenseMap response was not valid JSON");
        throw new AppError(502, "INVALID_PROVIDER_RESPONSE", "The sensor data service sent data AirCheck could not read.");
    }
}

function networkError(error, timeoutMs) {
    if (isTimeout(error)) {
        console.error(`[PROVIDER_TIMEOUT] openSenseMap did not answer within ${timeoutMs} ms`);
        return new AppError(502, "PROVIDER_TIMEOUT", "The sensor data service took too long to respond.");
    }
    console.error(`[PROVIDER_UNAVAILABLE] Could not reach openSenseMap (${error.name})`);
    return new AppError(502, "PROVIDER_UNAVAILABLE", "The sensor data service could not be reached.");
}

function isTimeout(error) {
    return error?.name === "TimeoutError" || error?.name === "AbortError";
}