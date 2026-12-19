
import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { requireTenant } from "../middleware/tenant.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";

import {
  createNotificationController,
  getNotificationsController,
  getUnreadNotificationCountController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
  deleteNotificationController,
  deleteAllNotificationsController
} from "../controllers/notification.controller.js";

const router = Router();

router.use(authenticate);
router.use(requireTenant);

// Create Notification - Admin only
router.post(
  "/",
  authorizeRoles("admin"),
  createNotificationController
);

// Get unread count - Keep before /:id routes
router.get(
  "/unread-count",
  getUnreadNotificationCountController
);

// Get all notifications
router.get("/", getNotificationsController);

// Mark all as read
router.patch(
  "/read-all",
  markAllNotificationsAsReadController
);

// Delete all notifications
router.delete(
  "/",
  deleteAllNotificationsController
);

// Mark one as read
router.patch(
  "/:id/read",
  markNotificationAsReadController
);

// Delete one notification
router.delete(
  "/:id",
  deleteNotificationController
);

export default router;
