import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

export async function listEvents(_req: Request, res: Response) {
  const [events, taskDeadlines, projectDeadlines] = await Promise.all([
    prisma.calendarEvent.findMany({ orderBy: { date: "asc" } }),
    prisma.task.findMany({
      where: { deadline: { not: null } },
      select: { id: true, title: true, deadline: true },
    }),
    prisma.project.findMany({
      where: { deadline: { not: null } },
      select: { id: true, name: true, deadline: true },
    }),
  ]);

  res.json({
    events,
    taskDeadlines: taskDeadlines.map((t) => ({ id: t.id, title: t.title, date: t.deadline, type: "task_deadline" })),
    projectDeadlines: projectDeadlines.map((p) => ({ id: p.id, title: p.name, date: p.deadline, type: "project_deadline" })),
  });
}

const createEventSchema = z.object({
  title: z.string().min(2),
  type: z.enum(["meeting", "testing_schedule", "release", "holiday"]),
  date: z.string().datetime(),
  teamId: z.string().uuid().optional(),
  notes: z.string().optional(),
});

export async function createEvent(req: Request, res: Response) {
  const body = createEventSchema.parse(req.body);
  const event = await prisma.calendarEvent.create({ data: { ...body, date: new Date(body.date) } });
  res.status(201).json(event);
}
