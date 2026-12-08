import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStationsQuery } from "../src/validation/stations-query.js";
import { AppError } from "../src/errors/app-error.js";

const isInvalidQuery = (error) =>
    error instanceof AppError && error.status === 400 && error.code === "INVALID_QUERY";

test("no parameters means no filters", () => {
    assert.deepEqual(parseStationsQuery({}), { area: null, tag: null, sensor: null });
});

test("valid parameters are trimmed and lowercased", () => {
    assert.deepEqual(parseStationsQuery({ area: " Indoor ", tag: "CAMPUS", sensor: "pm25" }), {
        area: "indoor", tag: "campus", sensor: "pm25",
    });
});

test("rejects an unknown area", () => {
    assert.throws(() => parseStationsQuery({ area: "underwater" }), isInvalidQuery);
});

test("rejects an unknown sensor", () => {
    assert.throws(() => parseStationsQuery({ sensor: "radiation" }), isInvalidQuery);
});

test("rejects a badly formed tag", () => {
    assert.throws(() => parseStationsQuery({ tag: "<script>" }), isInvalidQuery);
    assert.throws(() => parseStationsQuery({ tag: "" }), isInvalidQuery);
});

test("rejects unknown and repeated parameters", () => {
    assert.throws(() => parseStationsQuery({ url: "https://example.com" }), isInvalidQuery);
    assert.throws(() => parseStationsQuery({ area: ["indoor", "outdoor"] }), isInvalidQuery);
});