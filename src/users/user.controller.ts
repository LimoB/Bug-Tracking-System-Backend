import { Request, Response, NextFunction } from "express";
import {
  createUserService,
  deleteUserService,
  getUserByIdService,
  getUsersService,
  updateUserService,
  updateProfileService,
} from "./user.service";

//
// GET /api/users
// ADMIN only
//
export const getUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const users = await getUsersService();

    if (!users.length) {
      res.status(404).json({ message: "No users found" });
      return;
    }

    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

//
// GET /api/users/:id
// ADMIN only
//
export const getUserById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = Number(req.params.id);

  if (isNaN(userId)) {
    res.status(400).json({ message: "Invalid user ID" });
    return;
  }

  try {
    const user = await getUserByIdService(userId);

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

//
// POST /api/users
// ADMIN creates users
//
export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    res.status(400).json({
      message: "Email, password and role are required",
    });
    return;
  }

  try {
    const user = await createUserService(req.body);

    res.status(201).json({
      message: "User created successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

//
// PUT /api/users/:id
// ADMIN updates any user
//
export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = Number(req.params.id);

  if (isNaN(userId)) {
    res.status(400).json({ message: "Invalid user ID" });
    return;
  }

  try {
    const message = await updateUserService(userId, req.body);

    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

//
// DELETE /api/users/:id
// ADMIN only
//
export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = Number(req.params.id);

  if (isNaN(userId)) {
    res.status(400).json({ message: "Invalid user ID" });
    return;
  }

  try {
    const deleted = await deleteUserService(userId);

    if (!deleted) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

//
// PUT /api/users/profile
// Logged-in user updates their own profile
//
export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const userId = req.user.userId;

    const message = await updateProfileService(userId, req.body);

    res.status(200).json({
      message,
    });
  } catch (error) {
    next(error);
  }
};