import { readFile } from "node:fs/promises";
import { transformBoxes } from "./transform-boxes.js";

const DEFAULT_FIXTURE = new URL("../../fixtures/opensensemap-boxes.json", import.meta.url);

// Any station service must provide getStations() → { stations, updatedAt, source }.
export function createFixtureStationService(fixtureUrl = DEFAULT_FIXTURE) {
    return {
        async getStations() {
            const fixture = JSON.parse(await readFile(fixtureUrl, "utf8"));
            const referenceTime = new Date(fixture._fixtureInfo.referenceTime);
            return {
                stations: transformBoxes(fixture.boxes, referenceTime),
                updatedAt: referenceTime.toISOString(),
                source: "fixture",
            };
        },
    };
}