import { Request, Response, NextFunction } from "express";
import {
  createProjectService,
  deleteProjectService,
  getProjectByIdService,
  getProjectsService,
  updateProjectService,
  addProjectMemberService,
} from "./project.service";

//
// GET /api/projects
// Authenticated users
//
export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const projects = await getProjectsService();

    if (!projects.length) {
      res.status(404).json({ message: "No projects found" });
      return;
    }

    res.status(200).json(projects);
  } catch (error) {
    next(error);
  }
};

//
// GET /api/projects/:id
// Authenticated users
//
export const getProjectById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const projectId = Number(req.params.id);

  if (isNaN(projectId)) {
    res.status(400).json({ message: "Invalid project ID" });
    return;
  }

  try {
    const project = await getProjectByIdService(projectId);

    if (!project) {
      res.status(404).json({ message: "Project not found" });
      return;
    }

    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
};

//
// POST /api/projects
// ADMIN & DEVELOPER
//
export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { name } = req.body;

  if (!name) {
    res.status(400).json({
      message: "Project name is required",
    });
    return;
  }

  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const creatorId = req.user.userId;

    const project = await createProjectService(
      req.body,
      creatorId
    );

    res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

//
// PUT /api/projects/:id
// ADMIN only
//
export const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const projectId = Number(req.params.id);

  if (isNaN(projectId)) {
    res.status(400).json({ message: "Invalid project ID" });
    return;
  }

  try {
    const message = await updateProjectService(
      projectId,
      req.body
    );

    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

//
// DELETE /api/projects/:id
// ADMIN only
//
export const deleteProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const projectId = Number(req.params.id);

  if (isNaN(projectId)) {
    res.status(400).json({ message: "Invalid project ID" });
    return;
  }

  try {
    const deleted = await deleteProjectService(projectId);

    if (!deleted) {
      res.status(404).json({ message: "Project not found" });
      return;
    }

    res.status(200).json({
      message: "Project deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

//
// POST /api/projects/:id/members
// ADMIN only
//
export const addProjectMember = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const projectId = Number(req.params.id);
  const { userId } = req.body;

  if (isNaN(projectId) || !userId) {
    res.status(400).json({
      message: "Project ID and userId are required",
    });
    return;
  }

  try {
    const message = await addProjectMemberService(
      projectId,
      userId
    );

    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};