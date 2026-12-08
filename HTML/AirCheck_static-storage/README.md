# AirCheck: Local Environmental Sensor Explorer

AirCheck is an accessible, responsive web interface for exploring environmental readings (temperature, humidity, air pressure, PM2.5, PM10, and CO2) from senseBox stations in the Hudson Valley. It shows each reading with the time it was measured, flags data that is old or invalid, and lets users save stations to a personal watchlist.

The current build runs on a local sample file, `sample-boxes.json`, which follows the openSenseMap response format. That way the interface can be built and tested against known cases before it is connected to the live API.

> Course: Software Development II, Marist University
> Author: Alexandre Christian Conoscente

\---

## 1\. Intended User and Primary Task

**Intended user:** A Marist student or nearby resident who wants to check conditions around campus and the Poughkeepsie riverfront before going outside, for example before a run, a bike ride, or a walk across campus.

**Primary task:** Find a station, read its latest measurements, decide whether those measurements are recent and believable, and save the stations they want to check again.

The interface is more than a static set of cards. Users can:

* filter stations by area type (outdoor, indoor, mobile), tag (`campus`, `parks`, `hudson-valley`), or measurement (PM2.5, Temperature, and so on),
* sort stations by most recent update or by a selected reading,
* see when the data set was last updated and when each reading was measured,
* see clear text labels for stale, missing, or invalid readings,
* add stations to a watchlist, rename them, and remove them (the persistence-ready feature).

\---

## 2\. Selected API

**openSenseMap API.** openSenseMap is a free, open citizen-science platform that collects data from senseBox and other environmental sensor stations around the world. Reading data does not require an API key.

* Documentation: https://docs.opensensemap.org/
* Base URL: `https://api.opensensemap.org`

|Endpoint|Purpose|Status|
|-|-|-|
|`GET /boxes?near={lng},{lat}\\\&maxDistance={m}`|Find stations near a location|Planned. Mocked by `sample-boxes.json`|
|`GET /boxes/{senseBoxId}`|Get one station with its sensors and latest readings|Planned|
|`GET /boxes/{senseBoxId}/data/{sensorId}`|Get reading history for one sensor|Future|

\---

## 3\. Running the Project

**Requirements:** A current version of Chrome, Firefox, Edge, or Safari. The project has no build step and needs no API key.

The app loads `sample-boxes.json` with `fetch()`. Browsers block `fetch()` for local files, so the project must be served from a local server. Opening `index.html` by double-clicking it will not work.

**Option A: VS Code Live Server**

1. Download or clone this repository.
2. Open the folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.

**Option B: Command line**

```bash
git clone \\\[repository URL]
cd \\\[project folder]
npx serve .
```

Then open the address shown in the terminal, usually `http://localhost:3000`.

\---

## 4\. Local Data Structure

### 4.1 `sample-boxes.json`

The sample file uses the same field names and nesting as openSenseMap. Replacing it with the live API later should only require changing the data source.

```json
{
  "updatedAt": "2026-10-29T19:20:00-04:00",
  "boxes": \\\[
    {
      "\\\_id": "fx0000000000000000000001",
      "name": "Riverside Park Station",
      "area": "outdoor",
      "tag": \\\["hudson-valley", "parks"],
      "currentLocation": { "type": "Point", "coordinates": \\\[-73.9352, 41.7213] },
      "lastMeasurementAt": "2026-10-29T14:55:00-04:00",
      "sensors": \\\[
        {
          "\\\_id": "fs01c",
          "title": "PM2.5",
          "unit": "µg/m³",
          "sensorType": "SDS 011",
          "lastMeasurement": { "value": "6.8", "createdAt": "2026-10-29T14:55:00-04:00" }
        }
      ]
    }
  ]
}
```

|Field|Type|Notes|
|-|-|-|
|`updatedAt`|ISO 8601 string|When the data set was captured. Shown as "Data last updated"|
|`boxes\\\[].\\\_id`|string|Station ID|
|`name`|string|Station display name|
|`area`|`"outdoor"` \| `"indoor"` \| `"mobile"`|Where the station is placed|
|`tag`|string\[]|May be empty|
|`currentLocation.coordinates`|`\\\[longitude, latitude]`|GeoJSON order: **longitude comes first**|
|`lastMeasurementAt`|ISO 8601 string, or `"data not found"`|Time of the station's newest reading|
|`sensors\\\[]`|array|May be empty|
|`sensors\\\[].title` / `unit` / `sensorType`|string|Measurement name, unit, and hardware model|
|`sensors\\\[].lastMeasurement`|object, or `"data not found"`|Contains `value` and `createdAt`|
|`lastMeasurement.value`|**string**|Numbers are stored as text, for example `"11.4"`. Can also be `"NaN"`|

### 4.2 Normalized app objects

The app converts each raw station into a cleaner object before showing it. The rendering code then never has to handle strings, swapped coordinates, or missing fields itself.

```js
const station = {
  id: "fx0000000000000000000001",
  name: "Riverside Park Station",
  area: "outdoor",
  tags: \\\["hudson-valley", "parks"],
  location: { lat: 41.7213, lng: -73.9352 }, // reordered from \\\[lng, lat]
  lastMeasurementAt: Date | null,            // null if "data not found"
  status: "ok",                              // "ok" | "stale" | "no-data"
  sensors: \\\[
    {
      id: "fs01c",
      title: "PM2.5",
      unit: "µg/m³",
      sensorType: "SDS 011",
      value: 6.8,                // parsed number, or null
      measuredAt: Date | null,
      status: "ok"               // "ok" | "stale" | "missing" | "invalid"
    }
  ]
};
```

**Validation rules**

* **Missing:** `lastMeasurement` is `"data not found"`.
* **Invalid:** the value is not a finite number (`"NaN"`), is a known sensor error code (`-999`), or falls outside the physical range for that measurement. For example, PM2.5 above 999 µg/m³ or a temperature below −60 °C counts as invalid.
* **Stale:** the reading is more than 24 hours older than the reference time. The reference time is the file's `updatedAt` for sample data and the current time for live data.
* **No data:** the station has no sensors or no `lastMeasurementAt`.

Invalid and missing readings appear as "Unavailable" with a text reason. The app never shows them as numbers.

### 4.3 Test cases in the sample data

Each station in the sample file covers a specific case the interface has to handle:

|Station|Case covered|
|-|-|
|Riverside Park Station|Normal outdoor station with four sensors, including PM2.5 and PM10|
|Campus Library Rooftop|Elevated PM2.5 reading (48.9 µg/m³)|
|Makerspace Indoor Monitor|Indoor station with a high CO2 reading (1450 ppm)|
|Bike Courier Mobile Kit|Mobile station with no tags and one missing sensor reading|
|Old Mill Weather Box|Stale station whose last reading is from September 14|
|Faulty Test Rig|Invalid values: `-999`, `"NaN"`, and `999.9` (an SDS011 max-out value)|
|New Box (Not Yet Reporting)|Station with no sensors and no measurement time|

\---

## 5\. Persistence-Ready Feature: Station Watchlist

Users can **save a station to a watchlist**, choose which measurements to follow, and give it an optional nickname such as "Library roof." Right now the watchlist is stored in app state and copied to `localStorage`, so it survives a page reload. Each entry is shaped as a record that can later be saved to a backend database without changes to the interface.

**Proposed record fields**

|Field|Type|Description|
|-|-|-|
|`id`|string (UUID)|Unique ID for the watchlist entry|
|`userId`|string|Owner of the entry. Set to `"local-user"` until accounts exist|
|`stationId`|string|openSenseMap station `\\\_id`|
|`stationName`|string|Station name when saved, shown while live data loads|
|`nickname`|string \| null|Optional label chosen by the user|
|`trackedSensors`|string\[]|Measurement titles to highlight, for example `\\\["PM2.5", "PM10"]`|
|`createdAt`|ISO 8601 string|When the entry was created|
|`updatedAt`|ISO 8601 string|When the entry was last edited|

```js
const watchlistEntry = {
  id: "3f9a2c1e-7b4d-4e8a-9c2f-1a5b6d7e8f90",
  userId: "local-user",
  stationId: "fx0000000000000000000002",
  stationName: "Campus Library Rooftop",
  nickname: "Library roof",
  trackedSensors: \\\["PM2.5"],
  createdAt: "2026-10-30T20:15:00-04:00",
  updatedAt: "2026-10-30T20:15:00-04:00"
};
```

\---

## 6\. Testing Completed

\[Check only the items you actually tested, and add notes on anything that failed.]

**Data handling (using `sample-boxes.json`)**

* \[ ] All 7 stations appear, including the station with no sensors
* \[ ] Coordinates are read in `\\\[lng, lat]` order
* \[ ] String values such as `"11.4"` are converted to numbers
* \[ ] Faulty Test Rig shows "Unavailable" for `-999`, `NaN`, and `999.9`
* \[ ] The missing temperature on Bike Courier Mobile Kit shows "No reading"
* \[ ] Old Mill Weather Box is labeled stale
* \[ ] New Box shows a "Not yet reporting" message
* \[ ] Filtering by area, tag, and measurement returns the correct stations
* \[ ] Watchlist add, rename, and remove work, and the watchlist survives a reload

**Keyboard and accessibility**

* \[ ] Every control can be reached with `Tab` and `Shift+Tab` in a logical order
* \[ ] Buttons and toggles work with `Enter` and `Space`
* \[ ] Every interactive element shows a visible focus outline
* \[ ] There are no keyboard traps, and any dialog closes with `Esc`
* \[ ] Stale, missing, and invalid states use text labels, not just color
* \[ ] Data updates are announced to screen readers through an `aria-live` region
* \[ ] Contrast was checked with \[WAVE / Lighthouse / axe]

**Responsive**

* \[ ] Tested at about 375px (phone), 768px (tablet), and 1280px (desktop) wide
* \[ ] No horizontal scrolling at narrow widths
* \[ ] Layout still works at 200% browser zoom
* \[ ] Touch targets are at least 44×44px
* \[ ] Browsers tested: \[Chrome, Firefox, Safari, Edge]

\---

## 7\. Known Limitations

* **Sample data only:** The app does not call the live openSenseMap API yet, so "last updated" times describe the sample file, not current conditions.
* **Volunteer hardware:** Real stations can be miscalibrated, offline, or sending error values. The validation rules catch obvious problems, but they cannot confirm that a reading is accurate.
* **Simple validation:** Range limits are fixed values for each measurement type. They are not calibrated for specific sensor models.
* **Mobile stations:** A mobile station's location is only where it took its last reading, so distance from the user may not mean much.
* **Indoor readings:** Indoor stations such as the Makerspace monitor do not reflect outdoor air and are labeled to make that clear.
* **Local-only persistence:** The watchlist is saved in one browser on one device. It does not sync between devices, and there are no user accounts.
* **Not a health tool:** AirCheck is for information only and does not replace official air quality sources such as AirNow.

\---

## 8\. AI Assistance Disclosure

Claude was used to help draft this README based on the project's sample data.

