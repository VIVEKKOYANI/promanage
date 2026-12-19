
import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";

import {
  createCommentController,
  getCommentsByTaskController,
  updateCommentController,
  deleteCommentController
} from "../controllers/comment.controller.js";

const router = Router();

// All comment routes require authentication and tenant access.
router.use(authenticate);
router.use(requireTenant);

// Create Comment
router.post("/", createCommentController);

// Get Comments By Task
router.get("/task/:taskId", getCommentsByTaskController);

// Update Comment
router.put("/:id", updateCommentController);

// Delete Comment
router.delete("/:id", deleteCommentController);

export default router;
