import { test } from "node:test";
import assert from "node:assert/strict";
import { keepActiveStations } from "../src/services/active-stations.js";

const referenceTime = new Date("2026-12-01T19:00:00.000Z");
const station = (id, status, lastMeasurementAt) => ({ id, status, lastMeasurementAt });

test("keeps stations that reported recently, including stale ones", () => {
    const result = keepActiveStations([
        station("now", "ok", "2026-12-01T18:55:00.000Z"),
        station("three-days", "stale", "2026-11-28T19:00:00.000Z"),
    ], referenceTime);
    assert.deepEqual(result.map((s) => s.id), ["now", "three-days"]);
});

test("drops stations silent for more than 7 days", () => {
    const result = keepActiveStations([
        station("last-year", "stale", "2025-06-02T01:57:00.000Z"),
        station("eight-days", "stale", "2026-11-23T18:00:00.000Z"),
    ], referenceTime);
    assert.deepEqual(result, []);
});

test("drops stations that never reported or have no supported readings", () => {
    const result = keepActiveStations([
        station("never", "no-data", null),
        station("unsupported-only", "no-data", "2026-12-01T18:55:00.000Z"),
    ], referenceTime);
    assert.deepEqual(result, []);
});
