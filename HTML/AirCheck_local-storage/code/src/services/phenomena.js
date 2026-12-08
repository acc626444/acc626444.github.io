export const PHENOMENA = [
    { key: "temperature", label: "Temperature", unit: "°C", min: -60, max: 60, titles: ["temperature", "temperatur"] },
    { key: "humidity", label: "Relative humidity", unit: "%", min: 0, max: 100, titles: ["relative humidity", "humidity", "rel. luftfeuchte", "relative luftfeuchtigkeit", "luftfeuchtigkeit"] },
    { key: "pressure", label: "Air pressure", unit: "hPa", min: 300, max: 1100, titles: ["air pressure", "luftdruck", "atmosphärendruck"] },
    { key: "pm25", label: "PM2.5", unit: "µg/m³", min: 0, max: 999, titles: ["pm2.5", "pm 2.5", "pm25"] },
    { key: "pm10", label: "PM10", unit: "µg/m³", min: 0, max: 999, titles: ["pm10", "pm 10"] },
    { key: "co2", label: "CO2", unit: "ppm", min: 0, max: 10000, titles: ["co2", "co₂", "kohlendioxid"] },
];

export const PHENOMENON_KEYS = PHENOMENA.map((phenomenon) => phenomenon.key);

// Returns the matching phenomenon for a sensor title, or null if unsupported
export function findPhenomenon(title) {
    const normalized = title.trim().toLowerCase();
    return PHENOMENA.find((phenomenon) => phenomenon.titles.includes(normalized)) ?? null;
}