import { Router } from "express";
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addProjectMember,
} from "./project.controller";

import {
  authMiddleware,
  adminOnly,
} from "../middleware/bearAuth";

export const projectRouter = Router();

// GET all projects (Authenticated users)
projectRouter.get(
  "/",
  authMiddleware,
  getProjects
);

// GET project by ID (Authenticated users)
projectRouter.get(
  "/:id",
  authMiddleware,
  getProjectById
);

// CREATE project (Authenticated users)
projectRouter.post(
  "/",
  authMiddleware,
  createProject
);

// UPDATE project (ADMIN only)
projectRouter.put(
  "/:id",
  authMiddleware,
  adminOnly,
  updateProject
);

// DELETE project (ADMIN only)
projectRouter.delete(
  "/:id",
  authMiddleware,
  adminOnly,
  deleteProject
);

// ADD member to project (ADMIN only)
projectRouter.post(
  "/:id/members",
  authMiddleware,
  adminOnly,
  addProjectMember
);