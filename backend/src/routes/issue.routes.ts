import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as issueController from "../controllers/issue.controller";

export const issueRouter = Router();

issueRouter.use(requireAuth);
issueRouter.get("/", issueController.listIssues);
issueRouter.post("/", issueController.createIssue);
issueRouter.patch("/:id", issueController.updateIssueStatus);
