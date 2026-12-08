import express from "express";
import { fileURLToPath } from "node:url";
import { createApiRouter } from "./routes/api.js";
import { apiNotFound, errorHandler } from "./errors/handlers.js";
import { createFixtureStationService } from "./services/fixture-station-service.js";

const publicDir = fileURLToPath(new URL("../public", import.meta.url));

// Builds the Express app without starting it, so tests can use it
// on a random port without touching the normal one.
export function createApp({ stationService = createFixtureStationService() } = {}) {
  const app = express();
  app.disable("x-powered-by");

  // Application API (JSON only)
  app.use("/api", createApiRouter({ stationService }));
  app.use("/api", apiNotFound);

  // Project 1 interface, served from the same origin
  app.use(express.static(publicDir));

  app.use(errorHandler);
  return app;
}
