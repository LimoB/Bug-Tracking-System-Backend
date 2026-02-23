import { Request, Response } from "express";
import {
  registerService,
  loginService,
} from "./auth.service";

// Allowed roles must match your ENUM (uppercase)
const allowedRoles = ["ADMIN", "DEVELOPER", "TESTER"] as const;
type AllowedRole = typeof allowedRoles[number];

// ────────────────────────────────
// REGISTER
// ────────────────────────────────

export const registerController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      res.status(400).json({
        error: "Name, email and password are required",
      });
      return;
    }

    // Ensure role matches ENUM (default handled by DB if not provided)
    let finalRole: AllowedRole | undefined;

    if (role) {
      const upperRole = role.toUpperCase();
      if (!allowedRoles.includes(upperRole as AllowedRole)) {
        res.status(400).json({
          error: "Invalid role provided",
        });
        return;
      }
      finalRole = upperRole as AllowedRole;
    }

    const user = await registerService({
      name,
      email,
      password,
      role: finalRole ?? "TESTER", // fallback to default
    } as any);

    res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    res.status(400).json({
      error: (error as Error).message,
    });
  }
};

// ────────────────────────────────
// LOGIN
// ────────────────────────────────

export const loginController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        error: "Email and password are required",
      });
      return;
    }

    const result = await loginService(email, password);

    res.status(200).json({
      message: "Login successful",
      ...result,
    });
  } catch (error) {
    res.status(401).json({
      error: (error as Error).message,
    });
  }
};