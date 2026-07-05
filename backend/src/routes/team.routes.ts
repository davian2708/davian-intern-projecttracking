import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as teamController from "../controllers/team.controller";

export const teamRouter = Router();

teamRouter.use(requireAuth);
teamRouter.get("/", teamController.listTeams);
teamRouter.get("/:id", teamController.getTeam);
