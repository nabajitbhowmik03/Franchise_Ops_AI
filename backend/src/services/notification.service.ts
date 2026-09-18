export type NotificationPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type NotificationStatus =
  | "UNREAD"
  | "ACKNOWLEDGED"
  | "RESOLVED";

export interface Notification {
  id: number;
  source: string;
  title: string;
  message: string;
  priority: NotificationPriority;
  recipient: string;
  status: NotificationStatus;
  createdAt: Date;
}

let notifications: Notification[] = [
  {
    id: 1,
    source: "Sales Agent",
    title: "Sales Decline Detected",
    message: "Sales decreased by 12% compared to the previous month.",
    priority: "HIGH",
    recipient: "Outlet Manager",
    status: "UNREAD",
    createdAt: new Date(),
  },
  {
    id: 2,
    source: "Inventory Agent",
    title: "Low Stock Alert",
    message: "5 important products are below the reorder level.",
    priority: "CRITICAL",
    recipient: "Inventory Manager",
    status: "UNREAD",
    createdAt: new Date(),
  },
  {
    id: 3,
    source: "Staff Agent",
    title: "Low Staff Attendance",
    message: "Average staff attendance dropped below 70%.",
    priority: "MEDIUM",
    recipient: "HR Manager",
    status: "ACKNOWLEDGED",
    createdAt: new Date(),
  },
];

export const getNotifications = async () => {
  return notifications;
};

export const acknowledgeNotification = async (id: number) => {
  const notification = notifications.find(
    (item) => item.id === id
  );

  if (!notification) {
    throw new Error("Notification not found");
  }

  notification.status = "ACKNOWLEDGED";

  return notification;
};

export const resolveNotification = async (id: number) => {
  const notification = notifications.find(
    (item) => item.id === id
  );

  if (!notification) {
    throw new Error("Notification not found");
  }

  notification.status = "RESOLVED";

  return notification;
};