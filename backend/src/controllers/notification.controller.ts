import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error";
import { NotificationType } from "@prisma/client";
import { sendEmail } from "../utils/email";

// Reusable helper — other controllers call this instead of talking to Prisma
// directly, so notification creation stays in one place.
export async function notifyUsers(
  userIds: string[],
  type: NotificationType,
  message: string,
  link?: string
) {
  if (userIds.length === 0) return;

  await prisma.notification.createMany({
    data: userIds.map((userId) => ({ userId, type, message, link })),
  });

  const recipients = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { email: true, name: true },
  });

  const appUrl = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

  await Promise.all(
    recipients.map((user) =>
      sendEmail({
        to: user.email,
        subject: emailSubjectFor(type),
        html: `
          <p>Hi ${user.name},</p>
          <p>${message}</p>
          ${link ? `<p><a href="${appUrl}${link}">View in Pulse</a></p>` : ""}
        `,
      })
    )
  );
}

function emailSubjectFor(type: NotificationType): string {
  switch (type) {
    case "TASK_ASSIGNED":
      return "You were assigned a new task — Pulse";
    case "DEADLINE_APPROACHING":
      return "A deadline is approaching — Pulse";
    case "PROJECT_ASSIGNED":
      return "New project assigned to your team — Pulse";
    case "TASK_COMMENTED":
      return "New comment on your task — Pulse";
    case "BUG_REPORTED":
      return "New issue reported — Pulse";
    case "PROJECT_COMPLETED":
      return "Project completed — Pulse";
    case "MENTION":
      return "You were mentioned — Pulse";
    default:
      return "Notification — Pulse";
  }
}

export async function listMyNotifications(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.sub },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  res.json(notifications);
}

export async function markNotificationRead(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const notification = await prisma.notification.update({
    where: { id: req.params.id },
    data: { read: true },
  });
  res.json(notification);
}