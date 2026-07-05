import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error";

export async function listUsers(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      teamId: true,
      team: { select: { name: true } },
      availability: true,
      weeklyCapacityHrs: true,
    },
    orderBy: { name: "asc" },
  });
  res.json(users);
}

export async function getMe(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: req.user.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      teamId: true,
      team: { select: { id: true, name: true } },
      availability: true,
    },
  });
  res.json(user);
}

const availabilitySchema = z.object({
  status: z.enum([
    "AVAILABLE",
    "BUSY",
    "WORKING_FROM_HOME",
    "ON_LEAVE",
    "MEDICAL_LEAVE",
    "TRAINING",
  ]),
  note: z.string().optional(),
});

export async function updateMyAvailability(req: Request, res: Response) {
  if (!req.user) throw new AppError("Not authenticated", 401);
  const body = availabilitySchema.parse(req.body);

  const availability = await prisma.availability.upsert({
    where: { userId: req.user.sub },
    update: { status: body.status, note: body.note },
    create: { userId: req.user.sub, status: body.status, note: body.note },
  });

  res.json(availability);
}
