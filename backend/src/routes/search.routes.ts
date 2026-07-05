import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { prisma } from "../lib/prisma";

export const searchRouter = Router();

searchRouter.use(requireAuth);

searchRouter.get("/", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) return res.json({ projects: [], tasks: [], users: [], teams: [], issues: [] });

  const contains = { contains: q, mode: "insensitive" as const };

  const [projects, tasks, users, teams, issues] = await Promise.all([
    prisma.project.findMany({ where: { name: contains }, take: 5 }),
    prisma.task.findMany({ where: { title: contains }, take: 5 }),
    prisma.user.findMany({ where: { name: contains }, take: 5, select: { id: true, name: true, role: true } }),
    prisma.team.findMany({ where: { name: contains }, take: 5 }),
    prisma.issue.findMany({ where: { title: contains }, take: 5 }),
  ]);

  res.json({ projects, tasks, users, teams, issues });
});
