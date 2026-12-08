import { AppError } from "../errors/app-error.js";
import { PHENOMENON_KEYS } from "../services/phenomena.js";

// All parameters are optional; anything given must be valid.
const ALLOWED_PARAMS = ["area", "tag", "sensor"];
const AREAS = ["outdoor", "indoor", "mobile"];
const TAG_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/;

export function parseStationsQuery(query) {
    for (const name of Object.keys(query)) {
        if (!ALLOWED_PARAMS.includes(name)) {
            throw invalid(`Unknown query parameter. Allowed parameters: ${ALLOWED_PARAMS.join(", ")}.`);
        }
    }
    return {
        area: readChoice(query, "area", AREAS),
        tag: readTag(query),
        sensor: readChoice(query, "sensor", PHENOMENON_KEYS),
    };
}

// Returns the trimmed, lowercase value, or null if the parameter is absent
function readSingle(query, name) {
    const value = query[name];
    if (value === undefined) {
        return null;
    }
    if (typeof value !== "string") {
        throw invalid(`${name} may only be given once.`);
    }
    return value.trim().toLowerCase();
}

function readChoice(query, name, choices) {
    const value = readSingle(query, name);
    if (value !== null && !choices.includes(value)) {
        throw invalid(`${name} must be one of: ${choices.join(", ")}.`);
    }
    return value;
}

function readTag(query) {
    const value = readSingle(query, "tag");
    if (value !== null && !TAG_PATTERN.test(value)) {
        throw invalid("tag must be 1–40 lowercase letters, numbers, or hyphens.");
    }
    return value;
}

function invalid(message) {
    return new AppError(400, "INVALID_QUERY", message);
}
