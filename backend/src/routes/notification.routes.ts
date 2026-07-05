import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as notificationController from "../controllers/notification.controller";

export const notificationRouter = Router();

notificationRouter.use(requireAuth);
notificationRouter.get("/", notificationController.listMyNotifications);
notificationRouter.patch("/:id/read", notificationController.markNotificationRead);
