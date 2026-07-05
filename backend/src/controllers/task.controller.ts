import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error";
import { notifyUsers } from "./notification.controller";

const createTaskSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().min(2),
  description: z.string().optional(),
  assigneeId: z.string().uuid().optional(),
  estimatedHrs: z.number().nonnegative().default(0),
  deadline: z.string().datetime().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  stepTitles: z.array(z.string()).optional(), // e.g. the 10 regression test steps
  dependsOnIds: z.array(z.string().uuid()).optional(),
});

export async function createTask(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const body = createTaskSchema.parse(req.body);

  const task = await prisma.task.create({
    data: {
      projectId: body.projectId,
      title: body.title,
      description: body.description,
      assigneeId: body.assigneeId,
      estimatedHrs: body.estimatedHrs,
      deadline: body.deadline ? new Date(body.deadline) : undefined,
      priority: body.priority,
      createdById: req.user.sub,
      steps: body.stepTitles
        ? { create: body.stepTitles.map((title, i) => ({ title, position: i })) }
        : undefined,
      dependsOn: body.dependsOnIds ? { connect: body.dependsOnIds.map((id) => ({ id })) } : undefined,
    },
    include: { steps: true },
  });

  if (body.assigneeId) {
    await notifyUsers([body.assigneeId], "TASK_ASSIGNED", `You were assigned "${task.title}"`, `/tasks/${task.id}`);
  }

  res.status(201).json(task);
}

export async function listTasks(req: Request, res: Response) {
  const { assigneeId, projectId, status } = req.query;
  const tasks = await prisma.task.findMany({
    where: {
      assigneeId: typeof assigneeId === "string" ? assigneeId : undefined,
      projectId: typeof projectId === "string" ? projectId : undefined,
      status: typeof status === "string" ? (status as any) : undefined,
    },
    include: {
      steps: true,
      assignee: { select: { id: true, name: true } },
      project: { select: { id: true, name: true, teamId: true } },
    },
    orderBy: { deadline: "asc" },
  });
  res.json(tasks);
}

export async function getTask(req: Request, res: Response) {
  const task = await prisma.task.findUniqueOrThrow({
    where: { id: req.params.id },
    include: {
      steps: { orderBy: { position: "asc" } },
      comments: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: "asc" } },
      attachments: true,
      timeLogs: { include: { user: { select: { name: true } } } },
      assignee: { select: { id: true, name: true } },
      dependsOn: { select: { id: true, title: true, status: true } },
      issues: true,
      project: { select: { id: true, name: true, teamId: true } },
    },
  });
  res.json(task);
}

const updateTaskSchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().optional(),
  assigneeId: z.string().uuid().nullable().optional(),
  estimatedHrs: z.number().nonnegative().optional(),
  actualHrs: z.number().nonnegative().optional(),
  deadline: z.string().datetime().nullable().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "BLOCKED", "REVIEW", "COMPLETED"]).optional(),
});

export async function updateTask(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const body = updateTaskSchema.parse(req.body);

  const before = await prisma.task.findUniqueOrThrow({ where: { id: req.params.id } });

  const task = await prisma.task.update({
    where: { id: req.params.id },
    data: { ...body, deadline: body.deadline ? new Date(body.deadline) : body.deadline },
  });

  // Keep a version snapshot for audit / "version history" requirement
  await prisma.taskVersion.create({
    data: { taskId: task.id, snapshot: before as any, editedBy: req.user.sub },
  });

  if (body.assigneeId && body.assigneeId !== before.assigneeId) {
    await notifyUsers([body.assigneeId], "TASK_ASSIGNED", `You were assigned "${task.title}"`, `/tasks/${task.id}`);
  }

  res.json(task);
}

// Toggle an individual step, e.g. "Step 7 of 10" — this is the mechanism
// behind granular task progress instead of a single done/not-done flag.
export async function toggleStep(req: Request, res: Response) {
  const { done } = z.object({ done: z.boolean() }).parse(req.body);

  const step = await prisma.taskStep.update({
    where: { id: req.params.stepId },
    data: { done },
  });

  const allSteps = await prisma.taskStep.findMany({ where: { taskId: req.params.id } });
  const allDone = allSteps.length > 0 && allSteps.every((s) => s.done);

  const task = await prisma.task.findUnique({ where: { id: req.params.id } });

  if (task) {
    if (allDone && task.status !== "COMPLETED") {
      await prisma.task.update({ where: { id: req.params.id }, data: { status: "COMPLETED" } });
    } else if (!allDone && task.status === "COMPLETED") {
      // Someone unchecked a step on a task that was marked done — bring it
      // back to in-progress rather than leaving it falsely marked complete.
      await prisma.task.update({ where: { id: req.params.id }, data: { status: "IN_PROGRESS" } });
    }
  }

  res.json(step);
}

const commentSchema = z.object({
  body: z.string().min(1),
  mentions: z.array(z.string().uuid()).optional(),
});

export async function addComment(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const body = commentSchema.parse(req.body);

  const comment = await prisma.comment.create({
    data: {
      taskId: req.params.id,
      authorId: req.user.sub,
      body: body.body,
      mentions: body.mentions ?? [],
    },
  });

  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  const notifyIds = [task?.assigneeId, ...(body.mentions ?? [])].filter(
    (id): id is string => !!id && id !== req.user!.sub
  );
  await notifyUsers([...new Set(notifyIds)], "TASK_COMMENTED", `New comment on "${task?.title}"`, `/tasks/${req.params.id}`);

  res.status(201).json(comment);
}

const timeLogSchema = z.object({
  hours: z.number().positive(),
  note: z.string().optional(),
});

export async function logTime(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const body = timeLogSchema.parse(req.body);

  const [log] = await prisma.$transaction([
    prisma.timeLog.create({
      data: { taskId: req.params.id, userId: req.user.sub, hours: body.hours, note: body.note },
    }),
    prisma.task.update({
      where: { id: req.params.id },
      data: { actualHrs: { increment: body.hours } },
    }),
  ]);

  res.status(201).json(log);
}
