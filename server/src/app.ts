
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import projectRoutes from "./routes/project.routes.js";
import managerRoutes from "./routes/manager.routes.js";
import teamRoutes from "./routes/team.routes.js";
import employeeRoutes from "./routes/employee.routes.js";
import taskRoutes from "./routes/task.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import activityLogRoutes from "./routes/activityLog.routes.js";

import { errorHandler } from "./middleware/error.middleware.js";

import { env } from "./config/env.js";

const app = express();

// Hide Express fingerprint
app.disable("x-powered-by");

// Security headers
app.use(helmet());

// Allow only the configured frontend
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// Request body limits
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));

// Cookie support
app.use(cookieParser());

// Request logging only in development
if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

app.use("/api", apiLimiter);

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "ProManage API is running",
    timestamp: new Date().toISOString()
  });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// User Routes
app.use("/api/users", userRoutes);

// Admin Routes
app.use("/api/admin", adminRoutes);

// Project Routes
app.use("/api/projects", projectRoutes);

// Manager Routes
app.use("/api/managers", managerRoutes);

// Team Routes
app.use("/api/teams", teamRoutes);

// Employee Routes
app.use("/api/employees", employeeRoutes);

// Task Routes
app.use("/api/tasks", taskRoutes);

// Comment Routes
app.use("/api/comments", commentRoutes);

// Notification Routes
app.use("/api/notifications", notificationRoutes);

// Dashboard Routes
app.use("/api/dashboard", dashboardRoutes);

// Activity Log Routes
app.use("/api/activity-logs", activityLogRoutes);

// Global Error Handler
// Always register this after all routes.
app.use(errorHandler);

export default app;
