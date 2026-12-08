export const GROUPS = ["area", "tag", "sensor"];
export const GROUP_NAMES = { area: "an area", tag: "a tag", sensor: "a measurement" };
export const AREA_OPTIONS = [
    { value: "outdoor", label: "Outdoor" },
    { value: "indoor", label: "Indoor" },
    { value: "mobile", label: "Mobile" },
];
export const SENSOR_OPTIONS = [
    { value: "temperature", label: "Temperature" },
    { value: "humidity", label: "Humidity" },
    { value: "pressure", label: "Air pressure" },
    { value: "pm25", label: "PM2.5" },
    { value: "pm10", label: "PM10" },
    { value: "co2", label: "CO2" },
];
const TAG_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/;


export function optionsForGroup(group, knownTags) {
    if (group === "area") return AREA_OPTIONS;
    if (group === "sensor") return SENSOR_OPTIONS;
    if (group === "tag") return knownTags.map((tag) => ({ value: tag, label: tag }));
    return [];
}


export function isValidOption(group, value) {
    if (typeof value !== "string") return false;
    if (group === "area") return AREA_OPTIONS.some((option) => option.value === value);
    if (group === "sensor") return SENSOR_OPTIONS.some((option) => option.value === value);
    if (group === "tag") return TAG_PATTERN.test(value);
    return false;
}