import { Router } from "express";
import {
  registerController,
  loginController,
} from "./auth.controller";

export const authRouter = Router();

// ────────────────────────────────
// REGISTER (Public)
// ────────────────────────────────
authRouter.post(
  "/register",
  registerController
);

// ────────────────────────────────
// LOGIN (Public)
// ────────────────────────────────
authRouter.post(
  "/login",
  loginController
);