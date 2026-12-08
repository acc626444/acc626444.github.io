import { test } from "node:test";
import assert from "node:assert/strict";
import { sortStations } from "../src/services/sort-stations.js";

const station = (id, status, lastMeasurementAt) => ({ id, status, lastMeasurementAt });

test("reporting stations come first, then stale, then not reporting", () => {
    const sorted = sortStations([
        station("never", "no-data", null),
        station("old", "stale", "2025-06-02T01:57:00.000Z"),
        station("live", "ok", "2026-12-01T19:00:00.000Z"),
    ]);
    assert.deepEqual(sorted.map((s) => s.id), ["live", "old", "never"]);
});

test("within a group, the newest reading comes first", () => {
    const sorted = sortStations([
        station("earlier", "ok", "2026-12-01T18:00:00.000Z"),
        station("later", "ok", "2026-12-01T19:00:00.000Z"),
        station("no-time", "ok", null),
    ]);
    assert.deepEqual(sorted.map((s) => s.id), ["later", "earlier", "no-time"]);
});

test("does not change the original array", () => {
    const original = [station("b", "stale", null), station("a", "ok", null)];
    sortStations(original);
    assert.deepEqual(original.map((s) => s.id), ["b", "a"]);
});