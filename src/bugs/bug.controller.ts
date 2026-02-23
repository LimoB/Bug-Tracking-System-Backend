import { Request, Response, NextFunction } from "express";
import {
  createBugService,
  deleteBugService,
  getBugByIdService,
  getBugsService,
  updateBugService,
} from "./bug.service";

//
// GET /api/bugs
//
export const getBugs = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bugs = await getBugsService();

    if (!bugs.length) {
      res.status(404).json({ message: "No bugs found" });
      return;
    }

    res.status(200).json(bugs);
  } catch (error) {
    next(error);
  }
};

//
// GET /api/bugs/:id
//
export const getBugById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const bugId = Number(req.params.id);

  if (isNaN(bugId)) {
    res.status(400).json({ message: "Invalid bug ID" });
    return;
  }

  try {
    const bug = await getBugByIdService(bugId);

    if (!bug) {
      res.status(404).json({ message: "Bug not found" });
      return;
    }

    res.status(200).json(bug);
  } catch (error) {
    next(error);
  }
};

//
// POST /api/bugs
//
export const createBug = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { title, description, project_id } = req.body;

  if (!title || !description || !project_id) {
    res.status(400).json({
      message: "Title, description and project_id are required",
    });
    return;
  }

  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const reporterId = req.user.userId;

    const bug = await createBugService(req.body, reporterId);

    res.status(201).json({
      message: "Bug created successfully",
      bug,
    });
  } catch (error) {
    next(error);
  }
};

//
// PUT /api/bugs/:id
//
export const updateBug = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const bugId = Number(req.params.id);

  if (isNaN(bugId)) {
    res.status(400).json({ message: "Invalid bug ID" });
    return;
  }

  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const message = await updateBugService(
      bugId,
      req.body,
      req.user.userId
    );

    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

//
// DELETE /api/bugs/:id
//
export const deleteBug = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const bugId = Number(req.params.id);

  if (isNaN(bugId)) {
    res.status(400).json({ message: "Invalid bug ID" });
    return;
  }

  try {
    const deleted = await deleteBugService(bugId);

    if (!deleted) {
      res.status(404).json({ message: "Bug not found" });
      return;
    }

    res.status(200).json({
      message: "Bug deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};