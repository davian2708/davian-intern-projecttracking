import { Router } from "express";
import { authRouter } from "./auth.routes";
import { userRouter } from "./user.routes";
import { teamRouter } from "./team.routes";
import { projectRouter } from "./project.routes";
import { taskRouter } from "./task.routes";
import { issueRouter } from "./issue.routes";
import { notificationRouter } from "./notification.routes";
import { analyticsRouter } from "./analytics.routes";
import { searchRouter } from "./search.routes";
import { calendarRouter } from "./calendar.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/teams", teamRouter);
apiRouter.use("/projects", projectRouter);
apiRouter.use("/tasks", taskRouter);
apiRouter.use("/issues", issueRouter);
apiRouter.use("/notifications", notificationRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/search", searchRouter);
apiRouter.use("/calendar", calendarRouter);
