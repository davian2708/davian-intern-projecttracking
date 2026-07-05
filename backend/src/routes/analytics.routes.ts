import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as analyticsController from "../controllers/analytics.controller";

export const analyticsRouter = Router();

analyticsRouter.use(requireAuth);
analyticsRouter.get("/overview", analyticsController.overview);
analyticsRouter.get("/tasks-per-week", analyticsController.tasksCompletedPerWeek);
analyticsRouter.get("/workload-by-team", analyticsController.workloadByTeam);
