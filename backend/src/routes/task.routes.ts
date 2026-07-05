import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import * as taskController from "../controllers/task.controller";

export const taskRouter = Router();

taskRouter.use(requireAuth);
taskRouter.get("/", taskController.listTasks);
taskRouter.get("/:id", taskController.getTask);
taskRouter.post("/", requireRole("PROJECT_MANAGER", "TEAM_LEAD"), taskController.createTask);
taskRouter.patch("/:id", taskController.updateTask);
taskRouter.patch("/:id/steps/:stepId", taskController.toggleStep);
taskRouter.post("/:id/comments", taskController.addComment);
taskRouter.post("/:id/time-logs", taskController.logTime);
