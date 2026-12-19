
import mongoose from "mongoose";

import Notification from "../models/Notification.js";
import User from "../models/User.js";

import {AppError} from "../utils/AppError.js";

import {
  CreateNotificationInput,
  NotificationQueryInput
} from "../validators/notification.validator.js";

const validateIds = (
  organizationId: string,
  userId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }
};

// 1. Create Notification
export const createNotification = async (
  organizationId: string,
  input: CreateNotificationInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  if (!mongoose.Types.ObjectId.isValid(input.recipient)) {
    throw new AppError("Invalid recipient ID", 400);
  }

  const recipient = await User.findOne({
    _id: input.recipient,
    organizationId,
    isActive: true
  }).select("_id");

  if (!recipient) {
    throw new AppError("Recipient not found", 404);
  }

  const notification = await Notification.create({
    recipient: recipient._id,
    organizationId: new mongoose.Types.ObjectId(organizationId),
    message: input.message,
    type: input.type
  });

  return notification;
};

// 2. Get All Notifications
export const getNotifications = async (
  organizationId: string,
  userId: string,
  query: NotificationQueryInput
) => {
  validateIds(organizationId, userId);

  const {
    page,
    limit,
    isRead,
    type,
    sortOrder
  } = query;

  const filter: Record<string, unknown> = {
    organizationId,
    recipient: userId,
    isDeleted: { $ne: true }
  };

  if (isRead !== undefined) {
    filter.isRead = isRead;
  }

  if (type) {
    filter.type = type;
  }

  const skip = (page - 1) * limit;

  const sort = {
    createdAt: sortOrder === "asc" ? 1 as const : -1 as const
  };

  const [notifications, totalNotifications, unreadCount] =
    await Promise.all([
      Notification.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      Notification.countDocuments(filter),

      Notification.countDocuments({
        organizationId,
        recipient: userId,
        isRead: false,
        isDeleted: { $ne: true }
      })
    ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      currentPage: page,
      limit,
      totalNotifications,
      totalPages: Math.ceil(totalNotifications / limit),
      hasNextPage: page * limit < totalNotifications,
      hasPreviousPage: page > 1
    }
  };
};

// 3. Get Unread Notification Count
export const getUnreadNotificationCount = async (
  organizationId: string,
  userId: string
) => {
  validateIds(organizationId, userId);

  const count = await Notification.countDocuments({
    organizationId,
    recipient: userId,
    isRead: false,
    isDeleted: { $ne: true }
  });

  return { unreadCount: count };
};

// 4. Mark One Notification as Read
export const markNotificationAsRead = async (
  organizationId: string,
  userId: string,
  notificationId: string
) => {
  validateIds(organizationId, userId);

  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new AppError("Invalid notification ID", 400);
  }

  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      organizationId,
      recipient: userId,
      isDeleted: { $ne: true }
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  return notification;
};

// 5. Mark All Notifications as Read
export const markAllNotificationsAsRead = async (
  organizationId: string,
  userId: string
) => {
  validateIds(organizationId, userId);

  const result = await Notification.updateMany(
    {
      organizationId,
      recipient: userId,
      isRead: false,
      isDeleted: { $ne: true }
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    }
  );

  return {
    modifiedCount: result.modifiedCount
  };
};

// 6. Delete One Notification (Soft Delete)
export const deleteNotification = async (
  organizationId: string,
  userId: string,
  notificationId: string
) => {
  validateIds(organizationId, userId);

  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new AppError("Invalid notification ID", 400);
  }

  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      organizationId,
      recipient: userId,
      isDeleted: { $ne: true }
    },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date()
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  return notification;
};

// 7. Delete All Notifications (Soft Delete)
export const deleteAllNotifications = async (
  organizationId: string,
  userId: string
) => {
  validateIds(organizationId, userId);

  const result = await Notification.updateMany(
    {
      organizationId,
      recipient: userId,
      isDeleted: { $ne: true }
    },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date()
      }
    }
  );

  return {
    deletedCount: result.modifiedCount
  };
};
