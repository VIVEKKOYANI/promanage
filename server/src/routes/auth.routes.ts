
/**
 * Authentication Routes
 *
 * Defines API endpoints for user authentication.
 */

import { Router } from "express";

import { register, login, refreshSession, logout} from "../controllers/auth.controller.js";

const router = Router();

// POST /api/auth/register
router.post("/register", register);

// POST /api/auth/login
router.post("/login", login);

// POST /api/auth/refresh
router.post("/refresh", refreshSession);

// POST /api/auth/logout
router.post("/logout", logout);

export default router;
