import { loadConfig } from "./config.js";
import { createApp } from "./app.js";
import { createOpenSenseMapService } from "./services/opensensemap-service.js";

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(`Configuration error: ${error.message}`);
  process.exit(1);
}

const stationService = createOpenSenseMapService({
  baseUrl: config.providerBaseUrl,
  timeoutMs: config.providerTimeoutMs,
  search: config.search,
});

const app = createApp({ stationService });
const server = app.listen(config.port);

server.on("listening", () => {
  console.log(`AirCheck running at http://localhost:${server.address().port}`);
});

server.on("error", (error) => {
  console.error(`Could not start the server: ${error.message}`);
  process.exit(1);
});
