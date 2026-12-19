
import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/auth.middleware.js";

import {
  createNotificationSchema,
  notificationQuerySchema
} from "../validators/notification.validator.js";

import {
  createNotification,
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications
} from "../services/notification.service.js";

import {AppError} from "../utils/AppError.js";

// 1. Create Notification
export const createNotificationController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = createNotificationSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError("Validation failed", 400);
  }

  const notification = await createNotification(
    req.user!.organizationId,
    validation.data
  );

  res.status(201).json({
    success: true,
    message: "Notification created successfully",
    data: notification
  });
};

// 2. Get All Notifications
export const getNotificationsController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const validation = notificationQuerySchema.safeParse(req.query);

  if (!validation.success) {
    throw new AppError("Invalid notification query parameters", 400);
  }

  const result = await getNotifications(
    req.user!.organizationId,
    req.user!.id,
    validation.data
  );

  res.status(200).json({
    success: true,
    message: "Notifications fetched successfully",
    data: result.notifications,
    unreadCount: result.unreadCount,
    pagination: result.pagination
  });
};

// 3. Get Unread Count
export const getUnreadNotificationCountController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const result = await getUnreadNotificationCount(
    req.user!.organizationId,
    req.user!.id
  );

  res.status(200).json({
    success: true,
    message: "Unread notification count fetched successfully",
    data: result
  });
};

// 4. Mark One as Read
export const markNotificationAsReadController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const notificationId = req.params.id;

  if (typeof notificationId !== "string") {
    throw new AppError("Invalid notification ID", 400);
  }

  const notification = await markNotificationAsRead(
    req.user!.organizationId,
    req.user!.id,
    notificationId
  );

  res.status(200).json({
    success: true,
    message: "Notification marked as read",
    data: notification
  });
};

// 5. Mark All as Read
export const markAllNotificationsAsReadController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const result = await markAllNotificationsAsRead(
    req.user!.organizationId,
    req.user!.id
  );

  res.status(200).json({
    success: true,
    message: "All notifications marked as read",
    data: result
  });
};

// 6. Delete One
export const deleteNotificationController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const notificationId = req.params.id;

  if (typeof notificationId !== "string") {
    throw new AppError("Invalid notification ID", 400);
  }

  await deleteNotification(
    req.user!.organizationId,
    req.user!.id,
    notificationId
  );

  res.status(200).json({
    success: true,
    message: "Notification deleted successfully"
  });
};

// 7. Delete All
export const deleteAllNotificationsController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const result = await deleteAllNotifications(
    req.user!.organizationId,
    req.user!.id
  );

  res.status(200).json({
    success: true,
    message: "All notifications deleted successfully",
    data: result
  });
};
