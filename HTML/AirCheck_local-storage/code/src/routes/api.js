import { Router } from "express";
import { createStationsRouter } from "./stations.js";

export function createApiRouter({ stationService }) {
  const router = Router();
  router.use(createStationsRouter(stationService));
  return router;
}
