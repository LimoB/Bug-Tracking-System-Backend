import express, { Application, Request, Response } from "express";
import cors from "cors";

// import { logger } from "./middleware/logger";
// import { errorHandler } from "./middleware/errorHandler";
// import { authMiddleware } from "./middleware/auth";

// Routers
// import { authRouter } from "./auth/auth.route";
// import { userRouter } from "./users/user.route";
// import { projectRouter } from "./projects/project.route";
// import { bugRouter } from "./bugs/bug.route";
// import { commentRouter } from "./bug_comments/comment.route";

const app: Application = express();

// CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Core middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// app.use(logger);

// Health route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    message: "Bug Tracker API is running",
  });
});

// Public routes
// app.use("/api/auth", authRouter);

// Protected routes
// app.use("/api/users", authMiddleware, userRouter);
// app.use("/api/projects", authMiddleware, projectRouter);
// app.use("/api/bugs", authMiddleware, bugRouter);
// app.use("/api/comments", authMiddleware, commentRouter);

// Global error handler (always last)
// app.use(errorHandler);

export default app;