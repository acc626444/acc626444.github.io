import { AppError } from "../errors/app-error.js";
import { findPhenomenon } from "./phenomena.js";

const STALE_AFTER_MS = 24 * 60 * 60 * 1000; // 24 hours
const AREAS = ["outdoor", "indoor", "mobile"];

export function transformBoxes(rawBoxes, referenceTime) {
    if (!Array.isArray(rawBoxes)) {
        throw new AppError(502, "INVALID_PROVIDER_RESPONSE", "The sensor data service sent data AirCheck could not read.");
    }
    // Boxes missing required fields are skipped rather than failing the whole response
    return rawBoxes
        .map((box) => transformBox(box, referenceTime))
        .filter((station) => station !== null);
}

function transformBox(box, referenceTime) {
    if (!isObject(box) || !isNonEmptyString(box._id) || !isNonEmptyString(box.name)) {
        return null;
    }
    const location = readLocation(box.currentLocation);
    if (!location || !Array.isArray(box.sensors)) {
        return null;
    }

    const readings = box.sensors
        .map((sensor) => transformSensor(sensor, referenceTime))
        .filter((reading) => reading !== null);
    const lastMeasurementAt = parseDate(box.lastMeasurementAt);

    return {
        id: box._id,
        name: box.name.trim(),
        area: AREAS.includes(box.exposure) ? box.exposure : "unknown",
        tags: readTags(box.grouptag),
        location,
        lastMeasurementAt: lastMeasurementAt?.toISOString() ?? null,
        status: stationStatus(readings, lastMeasurementAt, referenceTime),
        readings,
    };
}

// Returns null for sensors AirCheck doesn't support (unknown title)
function transformSensor(sensor, referenceTime) {
    if (!isObject(sensor) || !isNonEmptyString(sensor._id) || typeof sensor.title !== "string") {
        return null;
    }
    const phenomenon = findPhenomenon(sensor.title);
    if (!phenomenon) {
        return null;
    }

    const reading = { id: sensor._id, phenomenon: phenomenon.key, label: phenomenon.label, unit: phenomenon.unit };
    const measurement = sensor.lastMeasurement;

    // openSenseMap sometimes sends only an ID string, or nothing at all
    if (!isObject(measurement) || measurement.value === null || measurement.value === undefined) {
        return { ...reading, value: null, observedAt: null, status: "missing" };
    }

    const observedAt = parseDate(measurement.createdAt);
    const value = readValue(measurement.value, sensor.unit, phenomenon);

    // Invalid values are never sent as numbers, so the browser can't display them
    if (value === null || observedAt === null || value < phenomenon.min || value > phenomenon.max) {
        return { ...reading, value: null, observedAt: observedAt?.toISOString() ?? null, status: "invalid" };
    }

    const isStale = referenceTime - observedAt > STALE_AFTER_MS;
    return { ...reading, value, observedAt: observedAt.toISOString(), status: isStale ? "stale" : "ok" };
}

// openSenseMap sends values as strings such as "11.4" (or "NaN")
function readValue(rawValue, rawUnit, phenomenon) {
    if (typeof rawValue !== "string" && typeof rawValue !== "number") {
        return null;
    }
    if (typeof rawValue === "string" && rawValue.trim() === "") {
        return null;
    }
    let value = Number(rawValue);
    if (!Number.isFinite(value)) {
        return null;
    }
    // Many senseBoxes report air pressure in Pa; AirCheck always uses hPa
    if (phenomenon.key === "pressure" && rawUnit === "Pa") {
        value = Math.round(value) / 100;
    }
    return value;
}

// GeoJSON order is [longitude, latitude]; AirCheck returns named fields
function readLocation(currentLocation) {
    const coordinates = currentLocation?.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2) {
        return null;
    }
    const [lng, lat] = coordinates;
    const valid = Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
    return valid ? { lat, lng } : null;
}

// grouptag can be a string, an array, or contain empty strings
function readTags(grouptag) {
    const raw = Array.isArray(grouptag) ? grouptag : [grouptag];
    const tags = raw
        .filter((tag) => typeof tag === "string")
        .map((tag) => tag.trim().toLowerCase().replace(/\s+/g, "-"))
        .filter((tag) => tag !== "");
    return [...new Set(tags)];
}

function stationStatus(readings, lastMeasurementAt, referenceTime) {
    if (readings.length === 0 || lastMeasurementAt === null) {
        return "no-data";
    }
    return referenceTime - lastMeasurementAt > STALE_AFTER_MS ? "stale" : "ok";
}

function parseDate(value) {
    if (typeof value !== "string") {
        return null;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

function isObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim() !== "";
}