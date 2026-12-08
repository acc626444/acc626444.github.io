import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { transformBoxes } from "../src/services/transform-boxes.js";
import { AppError } from "../src/errors/app-error.js";

const fixture = JSON.parse(
    await readFile(new URL("../fixtures/opensensemap-boxes.json", import.meta.url), "utf8"),
);
const referenceTime = new Date(fixture._fixtureInfo.referenceTime);
const stations = transformBoxes(fixture.boxes, referenceTime);
const byName = (name) => stations.find((station) => station.name === name);
const reading = (station, phenomenon) => station.readings.find((item) => item.phenomenon === phenomenon);

test("tags are lowercased with spaces turned into hyphens", () => {
    const [station] = transformBoxes([{ ...fixture.boxes[0], grouptag: ["CO2 Ampel", "Feinstaub"] }], referenceTime);
    assert.deepEqual(station.tags, ["co2-ampel", "feinstaub"]);
});

test("a missing grouptag gives no tags", () => {
    const { grouptag, ...boxWithoutTags } = fixture.boxes[0];
    const [station] = transformBoxes([boxWithoutTags], referenceTime);
    assert.deepEqual(station.tags, []);
});

test("transforms provider fields into the application shape", () => {
    assert.equal(stations.length, 7);
    const riverside = byName("Riverside Park Station");
    assert.equal(riverside.area, "outdoor");
    assert.deepEqual(riverside.tags, ["hudson-valley", "parks"]);
    assert.deepEqual(riverside.location, { lat: 41.7213, lng: -73.9352 }); // swapped from [lng, lat]
    assert.equal(riverside.status, "ok");
    assert.deepEqual(reading(riverside, "temperature"), {
        id: "fs01a", phenomenon: "temperature", label: "Temperature", unit: "°C",
        value: 11.4, observedAt: "2026-10-29T14:55:10.000Z", status: "ok",
    });
});

test("converts air pressure from Pa to hPa", () => {
    assert.equal(reading(byName("Campus Library Rooftop"), "pressure").value, 1016.3);
});

test("invalid values (-999, NaN, 999.9) become null with status invalid", () => {
    for (const item of byName("Faulty Test Rig").readings) {
        assert.equal(item.value, null);
        assert.equal(item.status, "invalid");
    }
});

test("a null lastMeasurement that is only an ID string is missing", () => {
    const temperature = reading(byName("Bike Courier Mobile Kit"), "temperature");
    assert.equal(temperature.value, null);
    assert.equal(temperature.status, "missing");
});

test("empty grouptag entries are dropped", () => {
    assert.deepEqual(byName("Bike Courier Mobile Kit").tags, []);
});

test("German titles are recognized and old readings are stale", () => {
    const oldMill = byName("Old Mill Weather Box");
    assert.equal(oldMill.status, "stale");
    assert.deepEqual(oldMill.readings.map((item) => [item.phenomenon, item.status]), [
        ["temperature", "stale"],
        ["humidity", "stale"],
    ]);
});

test("a station with no sensors has status no-data", () => {
    const newBox = byName("New Box (Not Yet Reporting)");
    assert.equal(newBox.status, "no-data");
    assert.equal(newBox.lastMeasurementAt, null);
    assert.deepEqual(newBox.readings, []);
});

test("boxes missing required fields are skipped", () => {
    const result = transformBoxes(
        [{ name: "No id" }, { _id: "x", name: "No location", sensors: [] }, fixture.boxes[0]],
        referenceTime,
    );
    assert.deepEqual(result.map((station) => station.id), ["fx0000000000000000000001"]);
});

test("a response that is not an array is rejected with a 502 AppError", () => {
    assert.throws(
        () => transformBoxes({ boxes: [] }, referenceTime),
        (error) => error instanceof AppError && error.status === 502 && error.code === "INVALID_PROVIDER_RESPONSE",
    );
});