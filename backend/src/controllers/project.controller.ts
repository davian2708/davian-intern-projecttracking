import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error";
import { notifyUsers } from "./notification.controller";

const createProjectSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  teamId: z.string().uuid(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  deadline: z.string().datetime().optional(),
  estimatedTotalHrs: z.number().nonnegative().default(0),
  isRecurringWeekly: z.boolean().default(false),
});

export async function listProjects(req: Request, res: Response) {
  const { teamId, status } = req.query;
  const projects = await prisma.project.findMany({
    where: {
      teamId: typeof teamId === "string" ? teamId : undefined,
      status: typeof status === "string" ? (status as any) : undefined,
    },
    include: {
      team: { select: { id: true, name: true } },
      tasks: { select: { id: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const withProgress = projects.map((p) => ({
    ...p,
    progress: p.tasks.length
      ? Math.round((p.tasks.filter((t) => t.status === "COMPLETED").length / p.tasks.length) * 100)
      : 0,
  }));

  res.json(withProgress);
}

export async function getProject(req: Request, res: Response) {
  const project = await prisma.project.findUniqueOrThrow({
    where: { id: req.params.id },
    include: {
      team: true,
      tasks: {
        include: {
          assignee: { select: { id: true, name: true } },
          steps: true,
        },
      },
      issues: true,
      meetingNotes: { orderBy: { createdAt: "desc" } },
    },
  });
  res.json(project);
}

export async function createProject(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const body = createProjectSchema.parse(req.body);

  const project = await prisma.project.create({
    data: {
      ...body,
      deadline: body.deadline ? new Date(body.deadline) : undefined,
      createdById: req.user.sub,
    },
  });

  // Notify the team lead that a new project was assigned to their team
  const team = await prisma.team.findUnique({ where: { id: body.teamId } });
  if (team?.leadId) {
    await notifyUsers([team.leadId], "PROJECT_ASSIGNED", `New project "${project.name}" assigned to your team`, `/projects/${project.id}`);
  }

  res.status(201).json(project);
}

const updateProjectSchema = createProjectSchema.partial().extend({
  status: z.enum(["PLANNED", "IN_PROGRESS", "BLOCKED", "REVIEW", "COMPLETED"]).optional(),
  actualHrs: z.number().nonnegative().optional(),
});

export async function updateProject(req: Request, res: Response) {
  const body = updateProjectSchema.parse(req.body);

  const before = await prisma.project.findUniqueOrThrow({ where: { id: req.params.id } });

  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: { ...body, deadline: body.deadline ? new Date(body.deadline) : undefined },
  });

  if (body.status === "COMPLETED" && before.status !== "COMPLETED") {
    const team = await prisma.team.findUnique({ where: { id: project.teamId } });
    const recipientIds = [team?.leadId, project.createdById].filter(
      (id): id is string => !!id
    );
    await notifyUsers(
      [...new Set(recipientIds)],
      "PROJECT_COMPLETED",
      `Project "${project.name}" was marked completed`,
      `/projects/${project.id}`
    );
  }

  res.json(project);
}

// Move a project from one team to another (Project Manager only — enforced in route)
export async function reassignProject(req: Request, res: Response) {
  const { teamId } = z.object({ teamId: z.string().uuid() }).parse(req.body);
  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: { teamId },
  });
  res.json(project);
}
