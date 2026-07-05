import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function listTeams(_req: Request, res: Response) {
  const teams = await prisma.team.findMany({
    include: {
      lead: { select: { id: true, name: true } },
      members: { select: { id: true, name: true, availability: true } },
      _count: { select: { projects: true } },
    },
    orderBy: { name: "asc" },
  });
  res.json(teams);
}

export async function getTeam(req: Request, res: Response) {
  const team = await prisma.team.findUniqueOrThrow({
    where: { id: req.params.id },
    include: {
      lead: { select: { id: true, name: true } },
      members: {
        select: {
          id: true,
          name: true,
          role: true,
          weeklyCapacityHrs: true,
          availability: true,
          assignedTasks: {
            where: { status: { not: "COMPLETED" } },
            select: { id: true, estimatedHrs: true, actualHrs: true, status: true },
          },
        },
      },
      projects: {
        orderBy: { createdAt: "desc" },
        include: { tasks: { select: { id: true, status: true } } },
      },
    },
  });

  // Compute per-member workload: capacity vs assigned hours
  const workload = team.members.map((m) => {
    const assignedHrs = m.assignedTasks.reduce((sum, t) => sum + t.estimatedHrs, 0);
    return {
      userId: m.id,
      name: m.name,
      capacityHrs: m.weeklyCapacityHrs,
      assignedHrs,
      remainingHrs: Math.max(m.weeklyCapacityHrs - assignedHrs, 0),
      overCapacity: assignedHrs > m.weeklyCapacityHrs,
    };
  });

  res.json({ ...team, workload });
}
