import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: DecodedToken;
    }
  }
}

// Match your DB enum exactly
export type UserRole = "ADMIN" | "DEVELOPER" | "TESTER";

export type DecodedToken = {
  userId: number;
  email: string;
  role: UserRole;
  exp?: number;
};

// Verify JWT
export const verifyToken = (
  token: string,
  secret: string
): DecodedToken | null => {
  try {
    return jwt.verify(token, secret) as DecodedToken;
  } catch (error) {
    return null;
  }
};

// Base authentication (no role restriction)
export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.header("Authorization");

  if (!authHeader) {
    res.status(401).json({ message: "Authorization header missing" });
    return;
  }

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  const decoded = verifyToken(token, process.env.JWT_SECRET as string);

  if (!decoded) {
    res.status(401).json({ message: "Invalid or expired token" });
    return;
  }

  req.user = decoded;
  next();
};

// Role-based guard factory
export const roleGuard = (allowedRoles: UserRole | UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const roles = Array.isArray(allowedRoles)
      ? allowedRoles
      : [allowedRoles];

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        message: "Forbidden: insufficient permissions",
      });
      return;
    }

    next();
  };
};

// Predefined guards
export const adminOnly = roleGuard("ADMIN");
export const developerOnly = roleGuard("DEVELOPER");
export const testerOnly = roleGuard("TESTER");

export const adminOrDeveloper = roleGuard(["ADMIN", "DEVELOPER"]);
export const allRoles = roleGuard(["ADMIN", "DEVELOPER", "TESTER"]);