import { Router } from "express";
import { getBugActivity } from "./activity.controller";
import { authMiddleware } from "../middleware/bearAuth";

export const bugActivityRouter = Router();

// GET activity by bug
bugActivityRouter.get(
  "/bug/:bugId",
  authMiddleware,
  getBugActivity
);