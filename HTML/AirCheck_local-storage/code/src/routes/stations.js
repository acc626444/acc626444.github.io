import { Router } from "express";
import { parseStationsQuery } from "../validation/stations-query.js";
import { filterStations } from "../services/filter-stations.js";
import { methodNotAllowed } from "../errors/handlers.js";
import { sortStations } from "../services/sort-stations.js";

// GET /api/stations?area=&tag=&sensor=
export function createStationsRouter(stationService) {
    const router = Router();

    router
        .route("/stations")
        .get(async (req, res) => {
            // Throws a 400 AppError for bad input; Express 5 passes it to errorHandler
            const filters = parseStationsQuery(req.query);
            const { stations, updatedAt, source } = await stationService.getStations();
            const data = sortStations(filterStations(stations, filters));
            res.json({ data, meta: { count: data.length, updatedAt, source, filters } });
        })
        .all(methodNotAllowed(["GET", "HEAD"]));

    return router;
}