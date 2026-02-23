import { Router } from "express";
import {
  createComment,
  deleteComment,
  getCommentsByBug,
} from "./comment.controller";

import {
  authMiddleware,
  adminOnly,
} from "../middleware/bearAuth";

export const commentRouter = Router();

// GET comments by bug (Authenticated users)
commentRouter.get(
  "/bug/:bugId",
  authMiddleware,
  getCommentsByBug
);

// CREATE comment (Authenticated users)
commentRouter.post(
  "/",
  authMiddleware,
  createComment
);

// DELETE comment (ADMIN only)
commentRouter.delete(
  "/:id",
  authMiddleware,
  adminOnly,
  deleteComment
);