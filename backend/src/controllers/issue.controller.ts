import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error";
import { notifyUsers } from "./notification.controller";

const createIssueSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(2),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  projectId: z.string().uuid(),
  taskId: z.string().uuid().optional(),
  screenshotUrl: z.string().optional(), // placeholder — swap for real upload URL later
});

export async function createIssue(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const body = createIssueSchema.parse(req.body);

  const issue = await prisma.issue.create({
    data: { ...body, reportedById: req.user.sub },
  });

  const project = await prisma.project.findUnique({
    where: { id: body.projectId },
    include: { team: { select: { leadId: true } } },
  });
  if (project?.team.leadId) {
    await notifyUsers([project.team.leadId], "BUG_REPORTED", `${body.severity} severity issue reported: "${body.title}"`, `/issues/${issue.id}`);
  }

  res.status(201).json(issue);
}

export async function listIssues(req: Request, res: Response) {
  const { projectId, status, severity } = req.query;
  const issues = await prisma.issue.findMany({
    where: {
      projectId: typeof projectId === "string" ? projectId : undefined,
      status: typeof status === "string" ? (status as any) : undefined,
      severity: typeof severity === "string" ? (severity as any) : undefined,
    },
    include: {
      reportedBy: { select: { id: true, name: true } },
      project: { select: { id: true, name: true, teamId: true } },
      task: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(issues);
}

const updateIssueSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "WONT_FIX"]),
});

export async function updateIssueStatus(req: Request, res: Response) {
  const body = updateIssueSchema.parse(req.body);
  const issue = await prisma.issue.update({ where: { id: req.params.id }, data: body });
  res.json(issue);
}
