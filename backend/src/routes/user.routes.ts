import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as userController from "../controllers/user.controller";

export const userRouter = Router();

userRouter.use(requireAuth);
userRouter.get("/", userController.listUsers);
userRouter.get("/me", userController.getMe);
userRouter.patch("/me/availability", userController.updateMyAvailability);
