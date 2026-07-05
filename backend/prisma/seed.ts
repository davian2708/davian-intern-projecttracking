import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const TEAMS = [
  { name: "Hardware Testing", slug: "hardware-testing" },
  { name: "Software Testing", slug: "software-testing" },
  { name: "BIOS/Firmware Validation", slug: "bios-firmware" },
  { name: "Software Development", slug: "software-dev" },
  { name: "Research & Development", slug: "rnd" },
];

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  // Project Manager (no team)
  const pm = await prisma.user.create({
    data: {
      name: "Alex Rivera",
      email: "pm@company.com",
      passwordHash,
      role: "PROJECT_MANAGER",
      availability: { create: { status: "AVAILABLE" } },
    },
  });

  for (const [i, teamDef] of TEAMS.entries()) {
    const team = await prisma.team.create({
      data: { name: teamDef.name, slug: teamDef.slug, discipline: teamDef.name },
    });

    const lead = await prisma.user.create({
      data: {
        name: `${teamDef.name} Lead`,
        email: `lead.${teamDef.slug}@company.com`,
        passwordHash,
        role: "TEAM_LEAD",
        teamId: team.id,
        availability: { create: { status: "AVAILABLE" } },
      },
    });

    await prisma.team.update({ where: { id: team.id }, data: { leadId: lead.id } });

    const memberNames = ["John", "Sarah", "Michael"];
    const members = [];
    for (const name of memberNames) {
      const member = await prisma.user.create({
        data: {
          name: `${name} (${teamDef.name})`,
          email: `${name.toLowerCase()}.${teamDef.slug}@company.com`,
          passwordHash,
          role: "TEAM_MEMBER",
          teamId: team.id,
          availability: { create: { status: i % 2 === 0 ? "AVAILABLE" : "BUSY" } },
        },
      });
      members.push(member);
    }

    // Sample project per team, matching the "BIOS Regression Testing" example
    const project = await prisma.project.create({
      data: {
        name: `${teamDef.name} — Weekly Regression`,
        description: `Recurring weekly regression cycle for ${teamDef.name}.`,
        teamId: team.id,
        priority: "HIGH",
        status: "IN_PROGRESS",
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        estimatedTotalHrs: 10,
        isRecurringWeekly: true,
        createdById: pm.id,
      },
    });

    await prisma.task.create({
      data: {
        projectId: project.id,
        title: "Regression Test Case — Full Suite",
        description: "10-step regression procedure.",
        assigneeId: members[0].id,
        createdById: lead.id,
        estimatedHrs: 5,
        priority: "HIGH",
        status: "IN_PROGRESS",
        steps: {
          create: Array.from({ length: 10 }, (_, idx) => ({
            title: `Step ${idx + 1}`,
            done: idx < 7,
            position: idx,
          })),
        },
      },
    });

    await prisma.task.create({
      data: {
        projectId: project.id,
        title: "Smoke test — build candidate",
        assigneeId: members[1].id,
        createdById: lead.id,
        estimatedHrs: 3,
        priority: "MEDIUM",
        status: "PENDING",
      },
    });
  }

  console.log("Seed complete. All users share the password: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
