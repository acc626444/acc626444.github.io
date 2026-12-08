// Reads server configuration from environment variables and validates it.
// Throws an Error with a clear message if any value is invalid.

const DEFAULTS = {
  PORT: "3000",
  PROVIDER_BASE_URL: "https://api.opensensemap.org",
  PROVIDER_TIMEOUT_MS: "10000",
  // Central Münster, Germany: openSenseMap has no active stations near Poughkeepsie
  SEARCH_LAT: "51.9607",
  SEARCH_LNG: "7.6261",
  SEARCH_RADIUS_M: "2500",
};

function readPort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error("PORT must be a whole number between 0 and 65535.");
  }
  return port;
}

function readProviderBaseUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("PROVIDER_BASE_URL must be a valid URL.");
  }
  if (url.protocol !== "https:") {
    throw new Error("PROVIDER_BASE_URL must use https.");
  }
  // Remove a trailing slash so paths can be joined as `${base}/boxes`
  return url.href.replace(/\/$/, "");
}

function readNumberInRange(name, value, min, max, wholeNumber = false) {
  const number = Number(value);
  const valid =
    value.trim() !== "" && Number.isFinite(number) && number >= min && number <= max &&
    (!wholeNumber || Number.isInteger(number));
  if (!valid) {
    throw new Error(`${name} must be a ${wholeNumber ? "whole " : ""}number between ${min} and ${max}.`);
  }
  return number;
}

// `env` can be passed in by tests; the server uses process.env.
export function loadConfig(env = process.env) {
  const setting = (name) => env[name] ?? DEFAULTS[name];
  return Object.freeze({
    port: readPort(setting("PORT")),
    providerBaseUrl: readProviderBaseUrl(setting("PROVIDER_BASE_URL")),
    providerTimeoutMs: readNumberInRange("PROVIDER_TIMEOUT_MS", setting("PROVIDER_TIMEOUT_MS"), 1, 30000, true),
    search: Object.freeze({
      lat: readNumberInRange("SEARCH_LAT", setting("SEARCH_LAT"), -90, 90),
      lng: readNumberInRange("SEARCH_LNG", setting("SEARCH_LNG"), -180, 180),
      radiusMeters: readNumberInRange("SEARCH_RADIUS_M", setting("SEARCH_RADIUS_M"), 100, 50000, true),
    }),
  });
}