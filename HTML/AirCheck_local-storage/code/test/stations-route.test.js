import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "../src/app.js";
import { createFixtureStationService } from "../src/services/fixture-station-service.js";
import { readFile } from "node:fs/promises";
import { createOpenSenseMapService } from "../src/services/opensensemap-service.js";

// Every test uses the local fixture, never the live provider.
async function startApp(stationService) {
    const server = createApp({ stationService }).listen(0);
    await once(server, "listening");
    return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
}

let server;
let baseUrl;
before(async () => {
    ({ server, baseUrl } = await startApp(createFixtureStationService()));
});
after(() => new Promise((resolve) => server.close(resolve)));

async function getJson(path, options) {
    const response = await fetch(`${baseUrl}${path}`, options);
    assert.match(response.headers.get("content-type"), /application\/json/);
    return { response, body: await response.json() };
}

test("GET /api/stations returns all stations with metadata", async () => {
    const { response, body } = await getJson("/api/stations");
    assert.equal(response.status, 200);
    assert.equal(body.data.length, 7);
    assert.deepEqual(body.meta, {
        count: 7,
        updatedAt: "2026-10-29T15:00:00.000Z",
        source: "fixture",
        filters: { area: null, tag: null, sensor: null },
    });
    // Sorted: newest reporting station first, never-reporting station last
    assert.equal(body.data[0].name, "Campus Library Rooftop");
    assert.equal(body.data.at(-1).name, "New Box (Not Yet Reporting)");
});

test("filters by area, tag, and sensor", async () => {
    const indoor = await getJson("/api/stations?area=indoor");
    assert.deepEqual(indoor.body.data.map((s) => s.name), ["Makerspace Indoor Monitor", "New Box (Not Yet Reporting)"]);
    const parks = await getJson("/api/stations?tag=parks");
    assert.deepEqual(parks.body.data.map((s) => s.name), ["Riverside Park Station"]);
    const co2 = await getJson("/api/stations?sensor=co2");
    assert.deepEqual(co2.body.data.map((s) => s.name), ["Makerspace Indoor Monitor"]);
});

test("a valid query with no matches returns 200 and empty data", async () => {
    const { response, body } = await getJson("/api/stations?area=mobile&tag=campus");
    assert.equal(response.status, 200);
    assert.deepEqual(body.data, []);
    assert.equal(body.meta.count, 0);
});

test("invalid input returns 400 INVALID_QUERY", async () => {
    const { response, body } = await getJson("/api/stations?area=underwater");
    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_QUERY");
});

test("an unsupported method returns 405 with an Allow header", async () => {
    const { response, body } = await getJson("/api/stations", { method: "POST" });
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("allow"), "GET, HEAD");
    assert.equal(body.error.code, "METHOD_NOT_ALLOWED");
});

test("an unknown API path returns a JSON 404", async () => {
    const { response, body } = await getJson("/api/station");
    assert.equal(response.status, 404);
    assert.equal(body.error.code, "NOT_FOUND");
});

test("an unexpected service failure returns a safe 500", async () => {
    const broken = await startApp({
        async getStations() {
            throw new Error("secret internal detail at /home/user/app.js");
        },
    });
    try {
        const response = await fetch(`${broken.baseUrl}/api/stations`);
        const text = await response.text();
        assert.equal(response.status, 500);
        assert.deepEqual(JSON.parse(text), {
            error: { code: "INTERNAL_ERROR", message: "Something went wrong on the server." },
        });
        assert.doesNotMatch(text, /secret|\/home\//);
    } finally {
        await new Promise((resolve) => broken.server.close(resolve));
    }
});

test("a provider failure returns 502, and the next request recovers", async () => {
    const fixture = JSON.parse(await readFile(new URL("../fixtures/opensensemap-boxes.json", import.meta.url), "utf8"));

    let providerIsDown = true;
    const stationService = createOpenSenseMapService({
        baseUrl: "https://provider.test",
        timeoutMs: 1000,
        search: { lat: 51.9607, lng: 7.6261, radiusMeters: 3000 },
        now: () => new Date(fixture._fixtureInfo.referenceTime),
        fetchFn: async () =>
            providerIsDown
                ? new Response("Service Unavailable", { status: 503 })
                : new Response(JSON.stringify(fixture.boxes), { status: 200 }),
    });
    const app = await startApp(stationService);

    try {
        const failed = await fetch(`${app.baseUrl}/api/stations`);
        const failedText = await failed.text();
        assert.equal(failed.status, 502);
        assert.equal(JSON.parse(failedText).error.code, "PROVIDER_ERROR");
        assert.doesNotMatch(failedText, /Service Unavailable|provider\.test/);

        providerIsDown = false;
        const recovered = await fetch(`${app.baseUrl}/api/stations`);
        const body = await recovered.json();
        assert.equal(recovered.status, 200);
        assert.equal(body.meta.source, "live");
        assert.equal(body.data.length, 5);
    } finally {
        await new Promise((resolve) => app.server.close(resolve));
    }
});