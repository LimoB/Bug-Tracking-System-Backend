import { Router } from "express";
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateProfile,
} from "./user.controller";

import {
  authMiddleware,
  adminOnly,
} from "../middleware/bearAuth";

export const userRouter = Router();

// GET all users (ADMIN only)
userRouter.get(
  "/",
  authMiddleware,
  adminOnly,
  getUsers
);

// GET user by ID (ADMIN only)
userRouter.get(
  "/:id",
  authMiddleware,
  adminOnly,
  getUserById
);

// CREATE user (ADMIN only)
userRouter.post(
  "/",
  authMiddleware,
  adminOnly,
  createUser
);

// UPDATE user (ADMIN only)
userRouter.put(
  "/:id",
  authMiddleware,
  adminOnly,
  updateUser
);

// DELETE user (ADMIN only)
userRouter.delete(
  "/:id",
  authMiddleware,
  adminOnly,
  deleteUser
);

// UPDATE own profile (any authenticated user)
userRouter.put(
  "/profile",
  authMiddleware,
  updateProfile
);