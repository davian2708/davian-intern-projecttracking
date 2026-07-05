import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import * as projectController from "../controllers/project.controller";

export const projectRouter = Router();

projectRouter.use(requireAuth);
projectRouter.get("/", projectController.listProjects);
projectRouter.get("/:id", projectController.getProject);
projectRouter.post("/", requireRole("PROJECT_MANAGER"), projectController.createProject);
projectRouter.patch("/:id", requireRole("PROJECT_MANAGER", "TEAM_LEAD"), projectController.updateProject);
projectRouter.patch("/:id/reassign", requireRole("PROJECT_MANAGER"), projectController.reassignProject);
