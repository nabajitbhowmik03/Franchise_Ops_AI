import { Request, Response } from "express";

import {
  getNotifications,
  acknowledgeNotification,
  resolveNotification,
} from "../services/notification.service";

export const getAllNotifications = async (
  req: Request,
  res: Response
) => {
  try {
    const notifications = await getNotifications();

    res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch notifications",
    });
  }
};


export const acknowledge = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    const notification =
      await acknowledgeNotification(id);

    res.status(200).json({
      success: true,
      message: "Notification acknowledged",
      data: notification,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: "Notification not found",
    });
  }
};


export const resolve = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    const notification =
      await resolveNotification(id);

    res.status(200).json({
      success: true,
      message: "Notification resolved",
      data: notification,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: "Notification not found",
    });
  }
};