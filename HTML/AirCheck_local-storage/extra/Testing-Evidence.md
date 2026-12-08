# Project 2 Testing Evidence

Record concise, reproducible evidence. Do not include credentials, private data, or raw sensitive provider responses.

## Environment

**Node.js version:** v24.20.0

**Installation command:** npm install

**Start command:** npm start

**Test command:** npm test

**Application URL:** http://localhost:3000

**Application endpoint:** GET /api/stations

**Provider or test stub used for this evidence:** openSenseMap API (https://api.opensensemap.org, 'GET /boxes') for manual testing. Automated tests use 'fixtures/opensensemap-boxes.json' and fake 'fetch' functions instead of the live API.

## Automated tests

Paste or summarize the final test result:

\~\~\~text
**Test command:** npm test
**Passing:** 45
**Failing:** 0
\~\~\~

|Test|Input or setup|Expected assertion|Result|
|-|-|-|:-:|
|Successful transformation|'transformBoxes()' on the fixture; 'createOpenSenseMapService()' with a fake 'fetch' returning the fixture boxes|Coordinates become '{ lat, lng };' values become numbers; 'Pa' becomes 'hPa'; provider URL contains 'near', 'maxDistance',  'full=true'; 'meta.source' is '"live"'|Pass|
|Valid filter/query|'GET /api/stations?area=indoor', '?tag=parks', '?sensor=co2' (fixture service)|200; returns exactly the 2 indoor stations, the 1 parks station, and the 1 CO2 station|Pass|
|Valid empty response|'GET /api/stations?area=mobile\&tag=campus'; fake provider returning '\[]'|200 with 'data: \[]' and 'meta.count: 0'|Pass|
|Invalid application input|'GET /api/stations?area=underwater'; unknown, repeated, and badly formed parameters|400 with 'error.code' 'INVALID\_QUERY'|Pass|
|Provider failure status|Fake 'fetch' returning 500, and 503 through the full app|502 'PROVIDER\_ERROR'; provider body and URL not in the response; next request succeeds without a restart|Pass|
|Timeout, malformed JSON, or invalid schema|Fake 'fetch' that never answers (20 ms limit); body 'not json {'; body '{ "boxes": "not an array" }'|502 'PROVIDER\_TIMEOUT'; 502 'INVALID\_PROVIDER\_RESPONSE' for both bad bodies|Pass|
|Unknown route|'GET /api/station'|404 JSON with 'error.code' 'NOT\_FOUND'|Pass|
|Unsupported method|'POST /api/stations'|405 with 'Allow: GET, HEAD' and 'error.code' 'METHOD\_NOT\_ALLOWED'|Pass|

**Explain how the tests avoid calling the live provider:**

'createApp()' accepts a station service as a parameter. Route tests pass a service that reads 'fixtures/opensensemap-boxes.json', a hand-made file in openSenseMap's '/boxes' format. The provider service accepts a 'fetchFn' parameter, so its tests pass fake functions that return the fixture, an error status, bad JSON, or never answer. No test calls 'api.opensensemap.org'. Each test server listens on port 0 (a random free port), so tests never touch the normal server.



## Manual HTTP and browser matrix

|Case|Exact request or action|Expected status/state|Actual status/state|Evidence and recovery|
|-|-|-|-|-|
|Default success|'GET http://localhost:3000/api/stations'|200; JSON list of stations; 'meta.source' is '"live"'; 'meta.updatedAt' is the current time|200; \[N] live stations, sorted with the active station "Stadtbücherei Münster" first; 'source' '"live"'|PowerShell output|
|Valid filtered request|'GET /api/stations?area=indoor'|200; only stations with 'area' '"indoor"'|200; only indoor stations returned, first "Geo1\_Floor-1\_TwinRoom" (tag 'co2-ampel')|PowerShell output|
|Valid no-match request|'GET /api/stations?area=mobile\&tag=campus'|200 with 'data: \[]' and 'meta.count: 0'|200; 'data: \[]', 'count: 0', 'source' '"live"', 'filters' '{ area: "mobile", tag: "campus", sensor: null }'|PowerShell output|
|Missing/invalid query|'GET /api/stations?area=underwater'|400 'INVALID\_QUERY'|400 'INVALID\_QUERY': "area must be one of: outdoor, indoor, mobile."|PowerShell output|
|Unknown API route|'GET /api/nothing'|404 JSON 'NOT\_FOUND'|404 'NOT\_FOUND': "API route not found."|PowerShell output|
|Unsupported method|'curl.exe -i -X POST http://localhost:3000/api/stations'|405 with 'Allow: GET, HEAD'|405 Method Not Allowed; 'Allow: GET, HEAD'; 'Content-Type: application/json'; 'METHOD\_NOT\_ALLOWED'|'curl.exe -i' output|
|Provider failure|PROVIDER\_BASE\_URL=https://api.github.com|502 'PROVIDER\_ERROR'|502 (Bad Gateway)|Browser console: 'GET /api/stations 502 (Bad Gateway)'|
|Provider timeout|'GET /api/stations' while openSenseMap was slow (also reproducible with 'PROVIDER\_TIMEOUT\_MS=1' in '.env')|502 'PROVIDER\_TIMEOUT'|502 'PROVIDER\_TIMEOUT'; log: '\[PROVIDER\_TIMEOUT] openSenseMap did not answer within 5000 ms' (also seen at 15000 ms)|Happened naturally on 12/01/2026. Screenshot of the JSON response saved|
|Malformed/invalid provider response|TODO (covered by automated tests with fake 'fetch')|502 'INVALID\_PROVIDER\_RESPONSE'|Automated tests pass for 'not json {' and '{ "boxes": "not an array" }'|'opensensemap-service.test.js'|
|Recovery|After a provider failure, restore '.env' and request '/api/stations' again|200 with live data|200; Try again loaded 14 live stations without reloading the page; "Data last updated" shows the new time|.env restored and server restarted|

## Response contract evidence

Provide one sanitized successful response:

\~\~\~json
{

&#x20; "data":\[{

&#x20; "id": "619e207a38aa6f001be9799b",

&#x20;     "name": "Mobile Fahrradstation",

&#x20;     "area": "mobile",

&#x20;     "tags": \[

&#x20;       "edu"

&#x20;     ],

&#x20;     "location": {

&#x20;       "lat": 51.954355,

&#x20;       "lng": 7.6316708

&#x20;     },

&#x20;     "lastMeasurementAt": "2026-11-27T09:49:31.717Z",

&#x20;     "status": "stale",

&#x20;     "readings": \[

&#x20;       {

&#x20;         "id": "619e207a38aa6f001be9799c",

&#x20;         "phenomenon": "temperature",

&#x20;         "label": "Temperature",

&#x20;         "unit": "°C",

&#x20;         "value": 27.29,

&#x20;         "observedAt": "2026-11-27T09:49:31.717Z",

&#x20;         "status": "stale"

&#x20;       }

&#x20;     ]

&#x20; }],

&#x20; "meta":\[{

&#x20;   "count": 14,

&#x20;   "updatedAt": "2026-12-01T23:35:49.564Z",

&#x20;   "source": "live",

&#x20;   "filters": {

&#x20;     "area": null,

&#x20;     "tag": null,

&#x20;     "sensor": null

&#x20;   }

&#x20; }]

}
\~\~\~

Provide one sanitized application-input error:

\~\~\~json
{
  "error": {
    "code": "INVALID\_QUERY",

&#x20;   "message": "area must be one of: outdoor, indoor, mobile."
  }
}
\~\~\~

Provide one sanitized provider-failure response:

\~\~\~json
{
  "error": {
    "code": "PROVIDER\_TIMEOUT",
    "message": "The sensor data service took too long to respond."
  }
}
\~\~\~

For each response, confirm:

* \[ ] Status agrees with the body.
* \[ ] Content-Type is JSON.
* \[ ] Fields and types match the documented contract.
* \[ ] No provider credential, internal path, stack, or raw provider body appears.

## Browser interface evidence

Describe the observed behavior for:

* *Loading:* "Loading stations…" in the 'aria-live' status line.
* *Success:* Station cards show the area, tags, name, each supported reading with its unit, and the time of the last reading. Reporting stations appear first. The status line reads "Showing N stations."
* *Empty:* A panel reads "No stations match this filter. Try another option, or choose All to see every station," and the status line announces the same.
* *Provider unavailable:* The status line turns red and reads "Could not load stations." followed by the server's safe message (for example, "The sensor data service took too long to respond."). A panel shows "Station data is unavailable." with a Try again button. No provider URL, stack trace, or raw provider text appears.
* *Retry and recovery:* 'Try again' and 'Refresh' repeat the request without reloading the page. After Try again, keyboard focus moves to Refresh, so it isn't lost when the panel is replaced.
* *Last-updated value:* "Data last updated: \[date and time]" shows 'meta.updatedAt' in the user's local time. Fixture data would add "(sample data, not live)". After an error, the time of the last successful load stays visible.
* *Keyboard operation:* All controls are native '<button>'s with 'aria-pressed', operable with "Tab", "Enter", and "Space".
* *Visible focus:* 3px orange ':focus-visible' outline with offset
* *Narrow viewport:* the card grid collapses to one column '(minmax(min(100%, 16rem), 1fr))'.
* *Persistence-ready feature:* The buttons are now "Save view as default" and "Clear saved view". They save the group plus the chosen option

## Failure injection

Explain exactly how you produced each failure without damaging the submitted project:

**Provider non-success status:** In '.env' (not committed), set 'PROVIDER\_BASE\_URL=https://api.opensensemap.org/not-a-real-path' and restart. The server requests a path that doesn't exist, openSenseMap returns an error status, and the server logs '\[PROVIDER\_ERROR] openSenseMap returned status \_\_\_' and returns 502 'PROVIDER\_ERROR'. 

**Timeout:** Happened naturally on 12/01/2026, when openSenseMap took longer than the limit then in use (5000 ms, then 15000 ms). Reproducible by setting 'PROVIDER\_TIMEOUT\_MS=1' in '.env' and restarting. The server logs only the time limit and returns 502 'PROVIDER\_TIMEOUT'.

**Malformed JSON or invalid schema:** openSenseMap can't be made to send bad JSON without changing submitted code, so this is demonstrated by automated tests. 'opensensemap-service.test.js' replaces 'fetch' with fakes that return 'not json {' and '{ "boxes": "not an array" }'; both produce 502 'INVALID\_PROVIDER\_RESPONSE'.

**Recovery procedure:** Remove the temporary line from '.env' (or set 'PROVIDER\_TIMEOUT\_MS' back to '10000'), restart with 'npm start', and click Try again in the browser. Live data returns without reloading the page. The automated recovery test also shows the server recovers without a restart once the provider answers again. All temporary settings were removed from '.env' after testing

## Security review

* \[ ] Real environment file is excluded.
* \[ ] .env.example contains safe placeholders.
* \[ ] Repository search found no credential.
* \[ ] Browser source contains no credential.
* \[ ] Network response contains no credential.
* \[ ] URLs contain no credential.
* \[ ] Logs contain no credential.
* \[ ] Client cannot select an arbitrary provider URL.



**Describe the credential search or inspection performed:**





## Known limitations

**List provider dependencies, incomplete edge cases, or behavior intentionally deferred to Project 3:**

1. the Münster search area (no active stations near Poughkeepsie)
2. openSenseMap's varying response time (2 to 15+ seconds, 15-second limit)
3. live data showing only stations active within 7 days, within 2500 m, sorted live-first
4. sensors matched by title (English and common German)

## Final reflection

What failure taught you the most about the browser–server–provider boundary?

What would you change before deploying this application publicly?

