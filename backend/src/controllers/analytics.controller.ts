import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function overview(_req: Request, res: Response) {
  const [projectsByStatus, tasksByStatus, issuesBySeverity, openIssues, criticalIssues, completedProjects] =
    await Promise.all([
      prisma.project.groupBy({ by: ["status"], _count: true }),
      prisma.task.groupBy({ by: ["status"], _count: true }),
      prisma.issue.groupBy({ by: ["severity"], _count: true }),
      prisma.issue.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      prisma.issue.count({ where: { severity: "CRITICAL", status: { not: "RESOLVED" } } }),
      prisma.project.count({ where: { status: "COMPLETED" } }),
    ]);

  res.json({
    projectsByStatus,
    tasksByStatus,
    issuesBySeverity,
    openIssues,
    criticalIssues,
    completedProjects,
  });
}

// Tasks completed per week, last 8 weeks — powers a simple velocity chart
export async function tasksCompletedPerWeek(_req: Request, res: Response) {
  const rows = await prisma.$queryRaw<{ week: Date; count: bigint }[]>`
    select date_trunc('week', "updatedAt") as week, count(*)::bigint as count
    from "Task"
    where status = 'COMPLETED'
      and "updatedAt" > now() - interval '8 weeks'
    group by week
    order by week asc
  `;
  res.json(rows.map((r) => ({ week: r.week, count: Number(r.count) })));
}

// Per-team workload distribution for a heatmap
export async function workloadByTeam(_req: Request, res: Response) {
  const teams = await prisma.team.findMany({
    include: {
      members: {
        select: {
          weeklyCapacityHrs: true,
          assignedTasks: { where: { status: { not: "COMPLETED" } }, select: { estimatedHrs: true } },
        },
      },
    },
  });

  const result = teams.map((team) => {
    const capacity = team.members.reduce((sum, m) => sum + m.weeklyCapacityHrs, 0);
    const assigned = team.members.reduce(
      (sum, m) => sum + m.assignedTasks.reduce((s, t) => s + t.estimatedHrs, 0),
      0
    );
    return {
      team: team.name,
      capacity,
      assigned,
      utilization: capacity ? Math.round((assigned / capacity) * 100) : 0,
    };
  });

  res.json(result);
}
