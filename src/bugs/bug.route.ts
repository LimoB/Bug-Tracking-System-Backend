import { Router } from "express";
import {
  getBugs,
  getBugById,
  createBug,
  updateBug,
  deleteBug,
} from "./bug.controller";

import {
  authMiddleware,
  adminOnly,
} from "../middleware/bearAuth";

export const bugRouter = Router();

// GET all bugs (Authenticated users)
bugRouter.get(
  "/",
  authMiddleware,
  getBugs
);

// GET bug by ID (Authenticated users)
bugRouter.get(
  "/:id",
  authMiddleware,
  getBugById
);

// CREATE bug (Authenticated users)
bugRouter.post(
  "/",
  authMiddleware,
  createBug
);

// UPDATE bug (Authenticated users)
bugRouter.put(
  "/:id",
  authMiddleware,
  updateBug
);

// DELETE bug (ADMIN only)
bugRouter.delete(
  "/:id",
  authMiddleware,
  adminOnly,
  deleteBug
);