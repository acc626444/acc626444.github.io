import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";

let server;
let baseUrl;

before(async () => {
  // Port 0 = any free port, so tests never collide with a running server
  server = createApp().listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

test("GET / serves the Project 1 interface", async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.match(await response.text(), /<h1>AirCheck<\/h1>/);
});

test("unknown API route returns a JSON 404", async () => {
  const response = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(response.status, 404);
  assert.match(response.headers.get("content-type"), /application\/json/);
  assert.deepEqual(await response.json(), {
    error: { code: "NOT_FOUND", message: "API route not found." },
  });
});

test("loadConfig uses safe defaults when nothing is set", () => {
  assert.deepEqual(loadConfig({}), {
    port: 3000,
    providerBaseUrl: "https://api.opensensemap.org",
    providerTimeoutMs: 10000,
    search: { lat: 51.9607, lng: 7.6261, radiusMeters: 2500 },
  });
});

test("loadConfig rejects an invalid search area", () => {
  assert.throws(() => loadConfig({ SEARCH_LAT: "95" }), /SEARCH_LAT/);
  assert.throws(() => loadConfig({ SEARCH_LNG: "" }), /SEARCH_LNG/);
  assert.throws(() => loadConfig({ SEARCH_RADIUS_M: "999999" }), /SEARCH_RADIUS_M/);
});

test("loadConfig rejects an invalid PORT", () => {
  assert.throws(() => loadConfig({ PORT: "abc" }), /PORT/);
});

test("loadConfig rejects a non-https provider URL", () => {
  assert.throws(
    () => loadConfig({ PROVIDER_BASE_URL: "http://api.opensensemap.org" }),
    /https/,
  );
});

test("loadConfig rejects an out-of-range timeout", () => {
  assert.throws(() => loadConfig({ PROVIDER_TIMEOUT_MS: "0" }), /PROVIDER_TIMEOUT_MS/);
});
