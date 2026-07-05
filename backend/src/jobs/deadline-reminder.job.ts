import { prisma } from "../lib/prisma";
import { notifyUsers } from "../controllers/notification.controller";

const CHECK_INTERVAL_MS = 60 * 60 * 1000; // hourly
const REMINDER_WINDOW_HOURS = 24;

async function checkApproachingDeadlines() {
  const windowEnd = new Date(Date.now() + REMINDER_WINDOW_HOURS * 60 * 60 * 1000);

  const tasks = await prisma.task.findMany({
    where: {
      deadline: { gte: new Date(), lte: windowEnd },
      status: { not: "COMPLETED" },
      assigneeId: { not: null },
    },
    select: { id: true, title: true, assigneeId: true },
  });

  for (const task of tasks) {
    if (!task.assigneeId) continue;

    // Avoid re-notifying the same person for the same task every hour
    const alreadyNotified = await prisma.notification.findFirst({
      where: {
        userId: task.assigneeId,
        type: "DEADLINE_APPROACHING",
        link: `/tasks/${task.id}`,
      },
    });
    if (alreadyNotified) continue;

    await notifyUsers(
      [task.assigneeId],
      "DEADLINE_APPROACHING",
      `"${task.title}" is due within 24 hours`,
      `/tasks/${task.id}`
    );
  }
}

export function startDeadlineReminderJob() {
  // Simple setInterval rather than node-cron — fine for a single backend
  // instance. Swap for a real scheduler if you ever run multiple replicas.
  checkApproachingDeadlines().catch((err) => console.error("[deadline-reminder] failed:", err));
  setInterval(() => {
    checkApproachingDeadlines().catch((err) => console.error("[deadline-reminder] failed:", err));
  }, CHECK_INTERVAL_MS);
}