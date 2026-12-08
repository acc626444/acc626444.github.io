# AirCheck: Environmental Sensor Explorer (Project 2)

AirCheck is an accessible, responsive web app for checking recent environmental readings (temperature, humidity, air pressure, PM2.5, PM10, and CO2) from openSenseMap sensor stations. Each reading is shown with the time it was measured, and readings that are old, missing, or impossible are labeled instead of shown as numbers.

In Project 2, the Project 1 interface no longer loads a local sample file. It requests AirCheck's own Express server, which retrieves data from openSenseMap, validates and transforms it, and returns a small, stable JSON response.

> Course: Software Development II, Marist University
> Author: Alexandre Christian Conoscente

\---

## 1\. Purpose, Intended User, and Primary Task

**Intended user:** A student or resident who is sensitive to air quality, such as someone with asthma or allergies, and wants to check conditions before a run, a bike ride, or a walk.

**Primary task:** Look at nearby stations, read their latest measurements, decide whether those readings are recent and believable, and decide whether to go out now, wait, or change plans.

Users can:

* filter stations by area (outdoor, indoor, mobile), by tag, or by measurement (PM2.5, CO2, and so on),
* see when the data was last updated and when each station last reported,
* see clear text labels for stale, missing, and invalid readings,
* refresh the data, and retry after an error without reloading the page,
* save the current filter as their default view (the persistence-ready feature).

**Search area:** The app was designed for the Marist campus, but openSenseMap currently has no active stations near Poughkeepsie (none within 50 km, and one inactive station within 120 km). The server therefore searches central Münster, Germany, which has many active stations. The search area is set in `.env` and can be pointed at campus once stations exist there.

\---

## 2\. Provider

**openSenseMap API**: a free, open citizen-science platform for environmental sensor stations (senseBoxes).

* Documentation: https://docs.opensensemap.org/
* Base URL: https://api.opensensemap.org
* **Endpoint used:** 'GET /boxes?near={lng},{lat}\&maxDistance={meters}\&full=true'

  * 'near' and 'maxDistance' select stations within the configured radius.
  * 'full=true' includes each sensor's latest measurement instead of only its ID.
* **Authentication:** none. openSenseMap read endpoints are public, so there is no API key to configure or protect.
* **License:** published measurements are open data (Public Domain Dedication and License 1.0).

\---

## 3\. Application Endpoint and Response Contract

### 'GET /api/stations'

All query parameters are optional and can be combined.

|Parameter|Allowed values|
|-|-|
|'area'|'outdoor', 'indoor', 'mobile'|
|'tag'|1–40 lowercase letters, numbers, or hyphens|
|'sensor'|'temperature', 'humidity', 'pressure', 'pm25', 'pm10', 'co2'|

Examples: '/api/stations', '/api/stations?area=indoor', '/api/stations?sensor=co2'

Values are trimmed and lowercased. An unknown value, an unknown parameter, or a parameter given twice returns 400.

### Successful response (200)

```json
{
  "data": \\\[
    {
      "id": "fx0000000000000000000001",
      "name": "Riverside Park Station",
      "area": "outdoor",
      "tags": \\\["hudson-valley", "parks"],
      "location": { "lat": 41.7213, "lng": -73.9352 },
      "lastMeasurementAt": "2026-10-29T14:55:10.000Z",
      "status": "ok",
      "readings": \\\[
        {
          "id": "fs01c",
          "phenomenon": "pm25",
          "label": "PM2.5",
          "unit": "µg/m³",
          "value": 6.8,
          "observedAt": "2026-10-29T14:55:10.000Z",
          "status": "ok"
        }
      ]
    }
  ],
  "meta": {
    "count": 1,
    "updatedAt": "2026-10-29T15:00:00.000Z",
    "source": "fixture",
    "filters": { "area": null, "tag": "parks", "sensor": null }
  }
}
```

|Field|Type|Notes|
|-|-|-|
|data\[].area|'"outdoor"', or '"indoor"', '"mobile"', or '"unknown"'||
|data\[].tags|string\[]|May be empty|
|data\[].location|'{ lat, lng }' numbers||
|data\[].lastMeasurementAt|ISO string \| null|null if the station has never reported|
|data\[].status|'"ok"', '"stale"', or '"no-data"'|Stale = newest reading more than 24 hours old|
|readings\[].value|number or null|Always null when the reading is `missing` or `invalid`|
|readings\[].observedAt|ISO string or null|When the reading was taken|
|readings\[].status|'"ok"', '"stale"', '"missing"', or '"invalid"'|See the rules below|
|meta.updatedAt|ISO string|When the server retrieved the data|
|meta.source`|'"live"' or '"fixture"'|The interface labels fixture data "sample data, not live"|
|meta.filters|object|The validated filters; null means not used|

**Reading rules**

* **missing:** the provider sent no measurement (for example, only an ID string or 'null').
* **invalid:** the value is not a finite number, has no valid timestamp, or is outside the believable range: temperature −60 to 60 °C, humidity 0–100 %, pressure 300–1100 hPa, PM2.5 and PM10 0–999 µg/m³, CO2 0–10000 ppm.
* **stale:** valid, but more than 24 hours older than 'meta.updatedAt'.

**Live data rules**

* Only active stations are returned: stations with at least one supported reading that reported within the last 7 days. openSenseMap otherwise returns hundreds of long-inactive stations.
* Stations are sorted: reporting stations first (newest reading first), then stale, then not reporting.

### Error responses

Every error uses one shape:

```json
{ "error": { "code": "INVALID\\\_QUERY", "message": "area must be one of: outdoor, indoor, mobile." } }
```

|Situation|Status|code|
|-|-|-|
|Invalid, unknown, or repeated query parameter|400|INVALID\_QUERY|
|Unknown '/api' path|404|NOT\_FOUND|
|Unsupported method on '/api/stations' ('Allow: GET, HEAD')|405|METHOD\_NOT\_ALLOWED|
|Unexpected server failure|500|INTERNAL\_ERROR|
|openSenseMap returned an error status|502|PROVIDER\_ERROR|
|openSenseMap did not answer within the time limit|502|PROVIDER\_TIMEOUT|
|openSenseMap could not be reached|502|PROVIDER\_UNAVAILABLE|
|openSenseMap sent malformed JSON or the wrong structure|502|INVALID\_PROVIDER\_RESPONSE|

Error messages never include provider URLs, provider response bodies, stack traces, or file paths.

\---

## 4\. Provider-to-Application Field Mapping

|openSenseMap field|Application field|Transformation|
|-|-|-|
|\_id|id|Required; boxes without it are skipped|
|name|name|Required; trimmed|
|exposure|area|Anything other than outdoor, indoor, or mobile becomes '"unknown"'|
|grouptag (string, array, or missing)|tags|Lowercased, spaces become hyphens ('"CO2 Ampel"' → '"co2-ampel"'), empty and duplicate tags removed|
|currentLocation.coordinates|location => { lat, lng }|Reordered from GeoJSON order and range-checked; boxes without a valid location are skipped|
|lastMeasurementAt|lastMeasurementAt|ISO string, or null if missing or invalid|
|(computed)|status|'ok', 'stale', or `no-data'|
|sensors\[].\_id|readings\[].id||
|sensors\[].title|readings\[].phenomenon, label|Matched against English and German titles (for example `Temperatur` and `rel. Luftfeuchte`); unsupported sensors are left out|
|sensors\[].unit|readings\[].unit|Fixed per measurement; pressure in Pa is converted to hPa|
|sensors\[].lastMeasurement.value|readings\[].value|Parsed with `Number()`; null when missing or invalid|
|sensors\[].lastMeasurement.createdAt|readings\[].observedAt|ISO string, or null|
|(computed)|readings\[].status|`ok`, `stale`, `missing`, or `invalid`|

Not passed to the browser: 'sensorType', 'model', 'currentLocation.type' and 'timestamp', and every other provider field.

\---

## 5\. Installation and Running

\*\*Supported Node.js version:\*\*developed on v24.20.0

```bash
npm install
cp .env.example .env 
npm start
```

The server prints its address ('AirCheck running at http://localhost:3000'). Open that address in a browser. Express serves the interface and the API from the same origin, so no CORS configuration is needed.

\---

## 6\. Environment Variables

|Name|Purpose|Default|
|-|-|-|
|PORT|Port the server listens on|3000|
|PROVIDER\_BASE\_URL|openSenseMap base URL (must be https)|https://api.opensensemap.org|
|PROVIDER\_TIMEOUT\_MS|How long to wait for openSenseMap, in milliseconds (1–30000)|10000|
|SEARCH\_LAT|Latitude of the search center|51.9607|
|SEARCH\_LNG|Longitude of the search center|7.6261|
|SEARCH\_RADIUS\_M|Search radius in meters (100–50000)|2500|

No secrets are required. The server checks every value at startup and stops with a clear message if one is invalid.

\---

## 7\. Automated Tests

```bash
npm test
```

45 tests run with the built-in Node.js test runner. None of them call the live provider:

* Route tests pass 'createApp()' a station service that reads 'fixtures/opensensemap-boxes.json', a hand-made file in openSenseMap's '/boxes' format.
* Provider tests pass the service a fake `fetch` that returns the fixture, an error status, malformed JSON, the wrong structure, or never answers.
* Tests use fixed times and random free ports, so they give the same result every time.

|Test file|What it covers|
|-|-|
|app.test.js|Interface served at '/', JSON 404, configuration validation|
|stations-query.test.js|Valid, invalid, unknown, and repeated query parameters|
|transform-boxes.test.js|Field transformation, Pa to hPa, invalid, missing, stale, and no-data cases, tags|
|opensensemap-service.test.js|Provider URL, success, empty result, error status, timeout, network failure, malformed JSON, wrong structure|
|stations-route.test.js|200, filtering, empty 200, 400, 404, 405 with 'Allow', safe 500, 502 and recovery|
|sort-stations.test.js|Station ordering|
|active-stations.test.js|Inactive stations removed from live data|

\---

## 8\. Manual Testing and Failure Injection

With the server running (`npm start`):

|Check|Request or action|Expected|
|-|-|-|
|Success|GET /api/stations|200, 'meta.source' '"live"'|
|Filter|GET /api/stations?area=indoor|200, only indoor stations|
|No matches|GET /api/stations?area=mobile\&tag=campus|200, 'data: \[]'|
|Invalid input|GET /api/stations?area=underwater|400 'INVALID\_QUERY'|
|Unknown route|GET /api/nothing|404 'NOT\_FOUND'|
|Wrong method|curl.exe -i -X POST http://localhost:3000/api/stations|405, 'Allow: GET, HEAD'|

**Failure injection** (each change goes in '.env', which is not committed; restart after each change):

* **Provider error status:** 'PROVIDER\_BASE\_URL=https://api.opensensemap.org/not-a-real-path', so the provider returns an error, and the app returns 502 'PROVIDER\_ERROR'.
* **Timeout:** 'PROVIDER\_TIMEOUT\_MS=1' gives 502 'PROVIDER\_TIMEOUT'.
* **Malformed JSON or wrong structure:** covered by automated tests with a fake 'fetch'.
* **Recovery:** remove the test line from '.env', restart, and click **Try again** in the interface. The data loads without reloading the page.

Full results are recorded in `Testing-Evidence.md`.

\---

## 9\. Security and Privacy Decisions

* **No credentials exist.** openSenseMap's read endpoints need no key, so none can leak through browser code, URLs, responses, or logs.
* **'.env' is never committed.** '.gitignore' excludes '.env' and '.env.\*'. '.env.example' contains only setting names and safe defaults.
* **The browser can't choose what the server requests.** The provider URL and search area come only from server configuration. The browser can send only 'area', 'tag', and 'sensor', and each is checked against a fixed list or pattern.
* **The provider is treated as untrusted.** Every field is checked before use, and only the fields the interface needs are returned.
* **Errors are safe.** The browser receives a fixed message and code, never a provider body, URL, stack trace, or file path. Server logs record only status codes, error types, and the request path.
* **Safe rendering.** The interface builds every element with DOM methods and 'textContent', never 'innerHTML', so provider text can't inject HTML.
* **No unrestricted CORS.** The interface and API share one origin, so CORS is not enabled.
* **No personal data.** The app stores only the user's saved filter, in their own browser.

\---

## 10\. Known Limitations and Provider Dependencies

* **Provider availability:** openSenseMap is a free, volunteer-run service with no uptime guarantee. When it fails, the server returns a 502 and the interface offers **Try again**.
* **Response time:** openSenseMap's response time varies (from about 2 seconds to more than 15 for the same request). The server waits up to 10 seconds, then returns 502 `PROVIDER\\\_TIMEOUT`. Every filter change makes a new request.
* **Search area:** the default area is central Münster, Germany, because openSenseMap has no active stations near Poughkeepsie.
* **Volunteer hardware:** stations can be miscalibrated or offline. Validation rejects impossible values but can't confirm accuracy, and range limits are not calibrated for specific sensor models.
* **Title matching:** sensors are matched by title (English and common German titles). Sensors with other titles are left out.
* **Mobile and indoor stations:** a mobile station's location is only where it last reported, and indoor readings don't reflect outdoor air. Both are labeled by area.
* **Local-only persistence:** the saved view is stored in one browser on one device, with no accounts or syncing, until Project 3.
* **Not a health tool:** AirCheck is for information only and does not replace official sources such as AirNow.

\---

## 11\. Persistence-Ready Feature and Project 3 Plan

### Current feature: saved default view

* **Save view as default** stores the current filter group and option (for example, Measurement → CO2).
* **Clear saved view** removes it.
* On the next visit, the page opens with the saved view.

It is stored in 'localStorage' under 'savedSensorFilter' as '{ "group": "sensor", "filter": "co2" }'. Saved values are checked when they are read, so an invalid or outdated value is ignored.

### Project 3: database record

|Field|Type|Description|
|-|-|-|
|id|string (UUID)|Unique record ID|
|userId|string|Owner of the record|
|group|`"all"', or '"area"', or '"tag"', or '"sensor"'|Filter group|
|filter|string or null|Chosen option, or null|
|createdAt|ISO string|When it was first saved|
|updatedAt|ISO string|When it was last changed|

|User action|Database operation|
|-|-|
|Page opens|Read the user's saved view|
|Save view as default (first time)|Create|
|Save view as default (again)|Update|
|Clear saved view|Delete|

**Provider data versus user data:** only user-owned choices are stored. Station readings belong to openSenseMap and are always fetched fresh; they are never saved as if they were the user's data.

**Possible extension:** a station watchlist (saved stations with optional nicknames), described in Project 1, is not implemented. It would be a Project 3 addition, stored as user-owned records that reference openSenseMap station IDs.

\---

## 12\. Project Structure

```text
src/                         
├── app.js
├── server.js
├── config.js
├── routes/
├── validation/
├── services/
└── errors/
public/
├── index.html
├── styles.css
└── frontend/
fixtures/
test/
```

\---

## 13\. AI Assistance Disclosure

N/A



