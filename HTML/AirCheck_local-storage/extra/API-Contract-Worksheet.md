# Project 2 API Contract Worksheet

Complete this worksheet before implementing the provider request. Update it if the approved design changes.

## 1\. Application purpose

**Project title:**

AirCheck: Environmental Sensor Explorer



**Intended user:**

A student or resident who is sensitive to air quality, such as someone with asthma or allergies, and wants to check current conditions from community sensor stations before a run, a bike ride, or a walk, instead of relying on a single regional forecast.



**Primary task:**

Look at nearby sensor stations, read their latest measurements (temperature, humidity, air pressure, PM2.5, PM10, CO2), see how recent and believable each reading is, and decide whether to go out now, wait, or change plans.



**What Project 1 currently does with local data:**

Loads a static JSON file of sample stations ('data/sample-boxes.json'), renders them as accessible, responsive cards built with DOM methods, lets the user filter by area, tag, or measurement, and lets the user save the current filter as a default view in localStorage and clear it again.



**What Project 2 will replace:**

The static local JSON file. The browser instead requests 'GET /api/stations' from the application's own Express server, which calls openSenseMap, validates and transforms the provider response, and returns a small, stable application contract.



**Persistence-ready user action that remains in memory until Project 3:**

Saving the current filter as the default view (for example, Measurement → CO2) with Save view as default, and removing it with Clear saved view. In Project 2 it is stored in localStorage in one browser; Project 3 moves it to a database record owned by the user.



## 2\. Provider feasibility

|Question|Answer|
|-|-|
|Provider name|openSenseMap|
|Official documentation URL|https://docs.opensensemap.org/ (API reference);<br />source: https://github.com/sensebox/openSenseMap-API|
|Provider endpoint|https://api.opensensemap.org/boxes|
|Required method|GET|
|Required path/query input|near=<lng>,<lat><br />maxDistance=<meters><br />full=true|
|Authentication method|None. Read endpoints are public; no key, token, or account is used.|
|Rate or usage limits relevant to the project|No published limit for reading. Response time varies widely (from about 2 seconds to more than 15 for the same request), so the server applies a 10-second timeout and makes one provider request per application request.|
|Cost or account requirements|Free; no account or key needed for reading.|
|Terms appropriate for educational use?|Yes. OpenSenseMap publishes measurements as open data. The interface footer credits openSenseMap as the data source.|
|Data timestamp supplied by provider|Per box: 'lastMeasurementAt'<br />Per sensor: 'lastMeasurement.createdAt'|
|Provider unavailable fallback for development|'fixtures/opensensemap-boxes.json', a hand-made file in openSenseMap's '/boxes' format with 7 boxes covering normal, stale, missing, invalid, and never-reporting cases. Automated tests pass it to the app through a fixture station service, so development and testing don't depend on the live provider.|



**Explain why this provider and endpoint support the established user task:**

The user's question is "what are conditions right now near me?" '/boxes' with 'near' and 'maxDistance' returns exactly the stations within a radius of a point, and with 'full=true' each station includes its sensors' latest values and timestamps. One request answers the whole task without a second call per station. Because readings carry their own timestamps, the app can honestly show how current each value is and flag stations that have gone quiet, a common issue with community sensors.



**Search area:** openSenseMap currently has no active stations near the Marist campus (none within 50 km; one inactive station within 120 km). The server therefore searches within 2500 m of central Münster, Germany, which has many active stations. The search center and radius are server configuration, so they can be pointed at campus once stations exist there.



## 3\. Application endpoint

**Method and path:**

\~\~\~text
GET /api/stations?area=indoor\&sensor=co2
\~\~\~

**Accepted query/path input:**

|Application field|Required?|Type|Normalization|Validation|Example|
|-|:-:|-|-|-|-|
|area|no|string (enum)|Trim; lowercase|One of 'outdoor', 'indoor', 'mobile'|indoor|
|tag|no|string|Trim; lowecase|1–40 characters: lowercase letters, numbers, or hyphens, starting with a letter or number|edu|
|sensor|No|string (Enum)|One of 'temperature', 'humidity', 'pressure', 'pm25', 'pm10', 'co2'|One of 'temperature', 'humidity', 'pressure', 'pm25', 'pm10', 'co2'|pm25|



**Input that is deliberately not accepted:**

* Raw provider parameters ('near', 'maxDistance', 'full', 'bbox', 'exposure', 'grouptag', 'phenomenon', 'date', 'format'): the server owns these, so the browser can't make unbounded or provider-specific requests.
* A search location or radius: the server searches a configured area, so the browser can't choose what the server requests.
* Free-text place names (no geocoding in this project).
* Historical date ranges (latest values only).
* Any credential, token, or write field.
* Unknown query parameters, and any parameter given more than once, are rejected with 400 INVALID\_QUERY, not ignored. A typo such as ?aera=indoor then produces a clear error instead of silently showing unfiltered results.

## 4\. Successful response contract

Write a realistic application response. Include only fields the browser needs.

\~\~\~json

{

&#x20; "data": \[

&#x20;   {

&#x20;     "id": "fx0000000000000000000001",

&#x20;     "name": "Riverside Park Station",

&#x20;     "area": "outdoor",

&#x20;     "tags": \["hudson-valley", "parks"],

&#x20;     "location": { "lat": 41.7213, "lng": -73.9352 },

&#x20;     "lastMeasurementAt": "2026-10-29T14:55:10.000Z",

&#x20;     "status": "ok",

&#x20;     "readings": \[

&#x20;       {

&#x20;         "id": "fs01b",

&#x20;         "phenomenon": "humidity",

&#x20;         "label": "Relative humidity",

&#x20;         "unit": "%",

&#x20;         "value": 68.2,

&#x20;         "observedAt": "2026-10-29T14:55:10.000Z",

&#x20;         "status": "ok"

&#x20;       },

&#x20;       {

&#x20;         "id": "fs01c",

&#x20;         "phenomenon": "pm25",

&#x20;         "label": "PM2.5",

&#x20;         "unit": "µg/m³",

&#x20;         "value": 6.8,

&#x20;         "observedAt": "2026-10-29T14:55:10.000Z",

&#x20;         "status": "ok"

&#x20;       }

&#x20;     ]

&#x20;   },

&#x20;   {

&#x20;     "id": "fx0000000000000000000005",

&#x20;     "name": "Old Mill Weather Box",

&#x20;     "area": "outdoor",

&#x20;     "tags": \["hudson-valley"],

&#x20;     "location": { "lat": 41.7402, "lng": -73.9601 },

&#x20;     "lastMeasurementAt": "2026-09-14T08:03:15.000Z",

&#x20;     "status": "stale",

&#x20;     "readings": \[

&#x20;       {

&#x20;         "id": "fs05b",

&#x20;         "phenomenon": "humidity",

&#x20;         "label": "Relative humidity",

&#x20;         "unit": "%",

&#x20;         "value": 91,

&#x20;         "observedAt": "2026-09-14T08:03:15.000Z",

&#x20;         "status": "stale"

&#x20;       }

&#x20;     ]

&#x20;   }

&#x20; ],

&#x20; "meta": {

&#x20;   "count": 2,

&#x20;   "updatedAt": "2026-10-29T15:00:00.000Z",

&#x20;   "source": "fixture",

&#x20;   "filters": { "area": null, "tag": "hudson-valley", "sensor": "humidity" }

&#x20; }

}
\~\~\~

For every application field, document its type and meaning:

|Field path|Type|Meaning|Required?|
|-|-|-|:-:|
|data|array|Station records, sorted: reporting first (newest reading first), then stale, then not reporting|Yes|
|data\[].id|string|Stable station identifier (openSenseMap box ID)|Yes|
|data\[].name|string|Display of the station|Yes|
|data\[].area|string (Enum)|'outdoor', 'indoor', mobile', or 'unknown'|Yes|
|data\[].tags|string\[]|Group tags, lowercase with hyphens; may be empty|Yes|
|data\[].location.lat|number|Stationlatitude, decimal degrees|Yes|
|data\[].location.lng|number|Station longitude, decimal degrees|Yes|
|data\[].lastMeasurementAt|string (enum)|ISO time of the station's newest reading; null if it never reported|Yes|
|data\[].status|string (enum)|'ok';'stale' (newest reading more than 24 hours old); 'no-data' (no supported readings or no measurement time)|Yes|
|data\[].readings|array|One entry per supported sensor; may be empty|Yes|
|reading\[].id|string|Sensor identifier|Yes|
|reading\[].phenomenon|string (enum)|'temperature', 'humidity', 'pressure', 'pm25', 'pm10', or 'co2'; matches the sensor filter values|Yes|
|reading\[].label|string|Display name, for example 'PM2.5'|Yes|
|reading\[].unit|string|Standard unit: °C, %, hPa, µg/m³, or ppm|Yes|
|reading\[].value|number or null|Latest value in the standard unit; always null when 'status' is 'missing' or 'invalid'|Yes|
|reading\[].observedAt|string or null|ISO time the provider says the value was measured|Yes|
|reading\[].status|string (Enum)|'ok', 'stale' (more than 24 hours old), 'missing' (no measurement sent), or 'invalid' (not a finite number, no valid timestamp, or outside the believable range)|Yes|
|meta.count|integer|Number of returned records|Yes|
|meta.updatedAt|integer|ISO time the server retrieved the data (for the fixture, its reference time)|Yes|
|meta.source|string (enum)|'live' or 'fixture', so the interface never presents sample data as current|Yes|
|meta.filters|object|Normalized filters actually used; 'null' means not used|Yes|

## 

## 5\. Provider-field mapping

Do not make the browser understand provider-specific names.

|Provider field|Validation|Application field|Transformation or unit conversion|
|-|-|-|-|
|\_id|Non-empty string; box skipped otherwise|id|None|
|name|Non-empty string; box skipped otherwise|name|Trimmed|
|exposure|Must be 'outdoor', 'indoor', or 'mobile'|area|Any other value becomes 'null'|
|grouptag|string array of strings, or missing|tags|Wrapped in an array if needed; lowercased; spaces become hyphens ('CO2 Ampel' → 'co2-ampel'); empty and duplicate tags removed|
|currentLocation.coordinates\[0]|number, -180...180|location.lng|GeoJSON order is '\[lng, lat]'; moved into named fields|
|currentLocation.coordinates\[1]|number, -90...90|location.lag|As above|
|lastMeasurementAt|valid date string, or treated as missing|lastMeasurementAt|Normalised to an ISO UTC string, or null|
|(derived)|---|status|'no-data- if no supported readings or no measurement time; 'stale' if more than 24 hours older than 'meta.updatedAt'; otherwise 'ok'|
|sensors|must be an array; box skipped otherwise|readings|Unsupported sensors are left out|
|sensors\[].id|non-empty string; sensor skipped otherwise|readings\[].id|None|
|sensors\[].title|string|readings\[].phenomenon, readings\[].label|Matched against an alias table:<br />temperature: 'Temperature', 'Temperatur';<br />humidity: 'Relative Humidity', 'Humidity', 'rel. Luftfeuchte', 'relative Luftfeuchtigkeit', 'Luftfeuchtigkeit';<br />pressure: 'Air Pressure', 'Luftdruck', 'Atmosphärendruck';<br />pm25: 'PM2.5', 'PM 2.5', 'PM25';<br />pm10: 'PM10', 'PM 10';<br />co2: 'CO2', 'CO₂', 'Kohlendioxid'.<br />Matching ignores case and surrounding spaces.|
|sensors\[].unit|string|readings\[].unit|Replaced by the standard unit for the phenomenon; used only to detect pressure in Pa|
|sensors\[].lastMeasurement.value|object with a value, else 'missing'; must parse to a finite number within range, else 'invalid'|readings\[].value|String parsed with 'Number()'; pressure in Pa divided by 100 to give hPa|
|sensors\[].lastMeasurement.createdAt|valid date string, else 'invalid'|readings\[].observedAt|Normalised to an ISO UTC string|
|(derived)|---|readings\[].status|'missing', 'invalid', 'stale' (more than 24 hours old), or ok|

**Which provider fields are intentionally omitted, and why?**

'model', 'description', 'image', 'weblink', 'createdAt', 'updatedAt', location history ('loc', 'locations'), 'currentLocation.type' and 'currentLocation.timestamp', integrations, 'sensors\[].sensorType', 'sensors\[].icon', and every other provider field. The interface doesn't need them, and leaving them out keeps the contract small, stable, and independent of openSenseMap's internal format.



Any owner- or account-related fields are never forwarded.

## 6\. Error contract

Use one stable JSON error shape:

\~\~\~json
{
"error": {
"code": "EXAMPLE\_CODE",
"message": "Safe user-facing explanation."
}
}
\~\~\~

|Situation|Application status|Error code|Safe client message|Safe server evidence|
|-|-:|-|-|-|
|Missing or invalid input|400|INVALID\_QUERY|Please provide a valid latitude, longitude, radius (0.5–25 km), and supported measurement type|Field name and rule that failed; request ID. Not logged: full query string beyond the validated fields|
|Unknown API route|404|NOT\_FOUND|That API route does not exist.|Method, path, request ID|
|Unsupported method|405|METHOD\_NOT\_ALLOWED|This route only supports GET." (with 'Allow: GET' header)|Method, path, request ID|
|Unexpected application failure|500|INTERNAL\_ERROR|Something went wrong on our side. Please try again.|Error name, stack trace (server log only), request ID|
|Provider failure status|502|PROVIDER\_ERROR|Sensor data is temporarily unavailable. Please try again shortly.|Provider HTTP status, provider path, elapsed ms, request ID|
|Provider timeout|502|PROVIDER\_TIMEOUT|The sensor service took too long to respond. Please try again.|Timeout setting, elapsed ms, request ID|
|Provider invalid JSON/schema|502|PROVIDER\_INVALID\_RESPONSE|Sensor data came back in an unexpected format. Please try again later.|Parse error or which schema check failed, content-type, request ID. Raw body not logged.|



**Explain why a valid zero-result response is 200 rather than an error:**

The request was valid and both the application and the provider worked correctly — there simply are no active outdoor stations with that measurement in the chosen radius. That is a true answer about the world, not a failure. Returning 200 with 'data: \[]' and 'meta.count: 0' lets the client show a helpful empty state ("No stations found within 5 km — try a larger radius") instead of an error/retry message, and keeps errors meaningful for monitoring.



## 7\. Provider request

**Provider URL construction:** https://api.opensensemap.org/boxes?near=<lng>,<lat>\&maxDistance=<radiusKm \* 1000>\&exposure=outdoor\&full=true



**Authentication header, if required:** None. The read endpoint is public; no Authorization header is sent.



**Timeout:** 5000 ms (configurable via 'PROVIDER\_TIMEOUT\_MS'), enforced with 'AbortController' / 'AbortSignal.timeout()'. On abort → 'PROVIDER\_TIMEOUT'.



**Accepted provider content type:** 'application/json' (send 'Accept: application/json'; reject responses whose 'Content-Type' does not start with 'application/json').



**Provider fields validated before transformation:**

* The response status is checked with 'response.ok'; any non-success status → 502 'PROVIDER\_ERROR'.
* The body must be an array; otherwise → 502 'INVALID\_PROVIDER\_RESPONSE'.
* Each box: '\_id' and 'name' are non-empty strings; 'currentLocation.coordinates' has at least two finite numbers in range; 'sensors' is an array. Boxes that fail are skipped rather than failing the whole response.
* Each sensor: '\_id' is a non-empty string and 'title' is a string; unsupported titles are skipped.
* Each measurement: 'lastMeasurement' is an object with a value (else 'missing'); the value parses to a finite number in the believable range and 'createdAt' is a valid date (else 'invalid').
* After transformation, live data keeps only active stations: at least one supported reading and a reading within the last 7 days. openSenseMap otherwise returns hundreds of long-inactive stations.



**Maximum or bounded request input:**

* The browser can send only 'area', 'tag', and 'sensor', each limited to a fixed list or a 1–40 character pattern.
* The search radius is server configuration, capped at 50000 m (default 2500 m).
* One provider request per application request; no per-station requests.

## 8\. Configuration

|Environment variable|Purpose|Required?|Safe example|
|-|-|:-:|-|
|PORT|Application listening port|No|3000|
|PROVIDER\_BASE\_URL|Provider base URL|No|https://api.opensensemap.org|
|PROVIDER\_TIMEOUT\_MS|https://api.opensensemap.org|No|2500|
|SEARCH\_LAT|latitude of the search center|No|51.9607|
|SEARCH\_LNG|Longitude of the search center|No|7.6261|
|SEARCH\_RADIUS\_M|Search radius in meters (100-50000)|No|2500|

Confirm:

* \[ ] Real .env files are ignored.
* \[ ] .env.example contains placeholders only.
* \[ ] No secret appears in public files.
* \[ ] No secret appears in URLs.
* \[ ] Logs and errors do not include secrets.
* \[ ] A compromised key can be revoked or rotated.

## 9\. Client transition

**Project 1 local loader:** 'loadStations()' in 'app.js' fetching './data/stations.json'

**Project 2 application URL:** '/api/stations?lat=…\&lng=…\&radiusKm=…\&phenomenon=…', requested by fetchStations() in public/frontend/api-client.js, built with URLSearchParams.

**Project 1 functions that remain unchanged:**

The filter groups (All, Area, Tag, Measurement) and their two-level button design; the saved-filter feature (save, restore on load, clear in 'localStorage', now in 'saved-view.js'); building cards with DOM methods and 'textContent'; the 'aria-live' status line; and the page's semantic structure, styles, and focus outline. Card rendering was updated for the new readings array and status labels.



**Loading behavior:**

Before the request, the status line ('role="status"', 'aria-live="polite"') shows "Loading stations…", the results region gets aria-busy="true", and every button is marked 'aria-disabled="true"', fades, and ignores clicks until the request finishes, so conflicting requests can't start. 'aria-disabled' is used instead of disabled so keyboard focus stays where it was. Controls are restored in 'finally'.



**Empty behavior:**

When 'data' is empty, a panel reads "No stations match this filter. Try another option, or choose All to see every station.", and the status line announces "No stations match this filter." It is not styled as an error.



**Provider-error and retry behavior:**

On a non-success response, the client reads 'error.message' from the JSON body (or uses "The server returned status N." if there is none). The status line turns red and reads "Could not load stations." plus that message, and a panel shows "Station data is unavailable." with a Try again button that repeats the same request without reloading the page. If 'fetch' itself fails, the message is "Could not reach the AirCheck server. Check your connection and try again." A response with an unexpected shape is treated as an error. There are no automatic retry loops.



**How last-updated information remains accurate:**

"Data last updated" shows 'meta.updatedAt' in a '<time datetime="…">' element, and each card shows "Last reading" from 'lastMeasurementAt'. Stale stations and readings are labeled in text ("Stale: no new readings in over 24 hours.", "(over 24 hours old)"), not by color alone. Fixture data is labeled "(sample data, not live)". All times come from the response, never from the browser's clock.



## 10\. Test-double plan

Automated tests must not call the live provider.



**How the provider will be replaced in tests:**

'createApp()' accepts a 'stationService' with one function, 'getStations()', which returns '{ stations, updatedAt, source }'. Route tests pass a fixture station service that reads 'fixtures/opensensemap-boxes.json', or a service that throws on purpose. The openSenseMap service itself accepts a 'fetchFn' (a fake 'fetch' returning 'new Response(...)' objects) and a now function (a fixed clock), so its tests control the provider's behavior and the current time. No test calls 'api.opensensemap.org'.



**Fixture shape:**

A hand-made array of 7 boxes in openSenseMap's '/boxes' format, keeping '\_id', 'name', 'exposure', 'grouptag', 'currentLocation', 'updatedAt', 'lastMeasurementAt', and 'sensors\[]' with '\_id', 'title', 'unit', 'sensorType', and 'lastMeasurement { value (string), createdAt }', plus a reference time. It includes a normal station, pressure in Pa, a high CO2 reading, a mobile station with an empty tag and a missing measurement, a stale station, invalid values ('-999', '"NaN"', '999.9'), and a station with no sensors.



**Success scenario:**

The fixture service returns the fixture → 200 with all 7 stations, sorted with the newest reporting station first and the never-reporting station last; provider fields mapped to application fields; values are numbers; Pa converted to hPa; invalid and missing readings have 'value: null'; the old station is 'stale'; 'meta.count' matches 'data.length'. The provider service with a fake 'fetch' requests '/boxes' with 'near', 'maxDistance', and 'full=true', and returns 'source: "live"'.



**Empty scenario:**

'GET /api/stations?area=mobile\&tag=campus' → 200 with 'data: \[]', 'meta.count: 0', and 'meta.filters' echoing the normalized input. A fake 'fetch' returning '\[]' gives an empty station list.



**Provider failure scenario:**

A fake 'fetch' returning status 500, and 503 through the full app → 502 'PROVIDER\_ERROR'; the body contains no provider text or URL, and the next request succeeds without a restart once the provider recovers.



**Timeout or malformed-response scenario:**

(a) A fake 'fetch' that never answers until aborted, with a 20 ms timeout → 502 'PROVIDER\_TIMEOUT'. (b) A body of 'not json' { → 502 'INVALID\_PROVIDER\_RESPONSE'. (c) A body of '{ "boxes": "not an array" }' → 502 'INVALID\_PROVIDER\_RESPONSE'. (d) A 'fetch' that throws → 502 'PROVIDER\_UNAVAILABLE'.



Also tested: 'area=underwater', 'sensor=radiation', badly formed tags, unknown parameters, and repeated parameters → 400 'INVALID\_QUERY'; 'POST /api/stations' → 405 with 'Allow: GET, HEAD'; 'GET /api/station' → 404; a service that throws an unexpected error → safe 500 with no internal details; configuration validation; sorting; and removal of inactive stations.



## 11\. Project 3 boundary

**User-owned record that will be stored:**

A watchlist entry — a station the user chose to save.



**Fields it will contain:**

'id' (app-generated UUID), 'userId' (owner), 'group' (all, area, tag, or sensor), 'filter' (the chosen option, or null), 'createdAt', and 'updatedAt'.



Opening the page reads the record; saving creates it the first time and updates it after that; Clear saved view deletes it.



**Why provider data is not the same as user-owned persistent data:**

Readings belong to openSenseMap and change every few minutes; storing them would create stale, duplicated copies of someone else's data. The saved view is created by the user, reflects their choice, and only changes when they change it.



A station watchlist (saved stations with optional nicknames) is a possible Project 3 extension. It would also be user-owned, storing only the openSenseMap station ID and the user's own nickname, never the readings.

**Which Project 2 endpoint remains read-only:**

'GET /api/stations'. It never writes anything and never sends data to openSenseMap.



## Instructor checkpoint

* \[ ] Purpose and provider remain feasible.
* \[ ] Endpoint input is appropriately limited.
* \[ ] Application contract is stable and smaller than the provider response.
* \[ ] Failure mapping is reasonable.
* \[ ] Credential handling is safe.
* \[ ] Testing can run without the provider.
* \[ ] Project 3 boundary remains clear.

