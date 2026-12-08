import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createOpenSenseMapService } from "../src/services/opensensemap-service.js";
import { AppError } from "../src/errors/app-error.js";

const fixture = JSON.parse(
    await readFile(new URL("../fixtures/opensensemap-boxes.json", import.meta.url), "utf8"),
);
const referenceTime = new Date(fixture._fixtureInfo.referenceTime);

function serviceWith(fetchFn, timeoutMs = 1000) {
    return createOpenSenseMapService({
        baseUrl: "https://provider.test",
        timeoutMs,
        search: { lat: 41.7223, lng: -73.9343, radiusMeters: 10000 },
        fetchFn,
        now: () => referenceTime,
    });
}

const jsonResponse = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const isAppError = (status, code) => (error) =>
    error instanceof AppError && error.status === status && error.code === code;

test("requests nearby boxes and returns transformed live stations", async () => {
    let requestedUrl;
    const service = serviceWith(async (url) => {
        requestedUrl = new URL(url);
        return jsonResponse(fixture.boxes);
    });

    const result = await service.getStations();

    assert.equal(requestedUrl.origin + requestedUrl.pathname, "https://provider.test/boxes");
    assert.equal(requestedUrl.searchParams.get("near"), "-73.9343,41.7223");
    assert.equal(requestedUrl.searchParams.get("maxDistance"), "10000");
    assert.equal(requestedUrl.searchParams.get("full"), "true");
    assert.equal(result.source, "live");
    assert.equal(result.updatedAt, "2026-10-29T15:00:00.000Z");
    assert.equal(result.stations.length, 5);
    assert.deepEqual(result.stations[0].location, { lat: 41.7213, lng: -73.9352 });
});

test("an empty provider list is a valid empty result", async () => {
    const result = await serviceWith(async () => jsonResponse([])).getStations();
    assert.deepEqual(result.stations, []);
});

test("a provider error status becomes 502 PROVIDER_ERROR", async () => {
    const service = serviceWith(async () => jsonResponse({ message: "internal" }, 500));
    await assert.rejects(service.getStations(), isAppError(502, "PROVIDER_ERROR"));
});

test("a provider that never answers becomes 502 PROVIDER_TIMEOUT", async () => {
    // Waits until the service's own timeout aborts the request.
    // The 5-second timer stands in for an open connection, keeping Node running.
    const neverAnswers = (url, { signal }) =>
        new Promise((resolve, reject) => {
            const connection = setTimeout(() => resolve(jsonResponse([])), 5000);
            signal.addEventListener("abort", () => {
                clearTimeout(connection);
                reject(signal.reason);
            });
        });
    await assert.rejects(serviceWith(neverAnswers, 20).getStations(), isAppError(502, "PROVIDER_TIMEOUT"));
});

test("a network failure becomes 502 PROVIDER_UNAVAILABLE", async () => {
    const service = serviceWith(async () => {
        throw new TypeError("fetch failed");
    });
    await assert.rejects(service.getStations(), isAppError(502, "PROVIDER_UNAVAILABLE"));
});

test("malformed JSON becomes 502 INVALID_PROVIDER_RESPONSE", async () => {
    const service = serviceWith(async () => new Response("not json {", { status: 200 }));
    await assert.rejects(service.getStations(), isAppError(502, "INVALID_PROVIDER_RESPONSE"));
});

test("JSON with the wrong shape becomes 502 INVALID_PROVIDER_RESPONSE", async () => {
    const service = serviceWith(async () => jsonResponse({ boxes: "not an array" }));
    await assert.rejects(service.getStations(), isAppError(502, "INVALID_PROVIDER_RESPONSE"));
});