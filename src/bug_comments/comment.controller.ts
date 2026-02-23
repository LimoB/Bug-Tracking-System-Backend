import { Request, Response, NextFunction } from "express";
import {
  createCommentService,
  deleteCommentService,
  getCommentsByBugService,
} from "./comment.service";

//
// GET /api/comments/bug/:bugId
//
export const getCommentsByBug = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const bugId = Number(req.params.bugId);

  if (isNaN(bugId)) {
    res.status(400).json({ message: "Invalid bug ID" });
    return;
  }

  try {
    const comments = await getCommentsByBugService(bugId);

    if (!comments.length) {
      res.status(404).json({ message: "No comments found" });
      return;
    }

    res.status(200).json(comments);
  } catch (error) {
    next(error);
  }
};

//
// POST /api/comments
//
export const createComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { bug_id, comment } = req.body;

  if (!bug_id || !comment) {
    res.status(400).json({
      message: "bug_id and comment are required",
    });
    return;
  }

  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const newComment = await createCommentService(
      req.body,
      req.user.userId
    );

    res.status(201).json({
      message: "Comment added successfully",
      comment: newComment,
    });
  } catch (error) {
    next(error);
  }
};

//
// DELETE /api/comments/:id
// ADMIN only
//
export const deleteComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const commentId = Number(req.params.id);

  if (isNaN(commentId)) {
    res.status(400).json({ message: "Invalid comment ID" });
    return;
  }

  try {
    const deleted = await deleteCommentService(commentId);

    if (!deleted) {
      res.status(404).json({ message: "Comment not found" });
      return;
    }

    res.status(200).json({
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};