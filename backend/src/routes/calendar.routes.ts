import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as calendarController from "../controllers/calendar.controller";

export const calendarRouter = Router();

calendarRouter.use(requireAuth);
calendarRouter.get("/", calendarController.listEvents);
calendarRouter.post("/", calendarController.createEvent);
