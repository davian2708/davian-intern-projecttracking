# Pulse Platform

A full-stack project tracking and team management system for a ~20-person
engineering organization split across 5 sub-teams (Hardware Testing,
Software Testing, BIOS/Firmware Validation, Software Development, R&D). The
full original spec this was built from is saved at `SPEC.md`.

Three roles — **Project Manager**, **Team Lead**, **Team Member** — each see
tailored views. Tasks track granular step-by-step progress (e.g. "7 of 10"
regression steps) instead of a single done/not-done flag, and every task has
a "Report Issue" flow that feeds a team-wide bug tracker.

## Architecture

Frontend and backend are fully separate — two independent apps, two
`package.json`s, deployed independently, talking over a REST API.

```
pulse-platform/
├── SPEC.md                  Original project spec, saved as its own file
├── docker-compose.yml        Runs Postgres + backend + frontend together
│
├── backend/                  Node.js + Express + TypeScript API
│   ├── prisma/
│   │   ├── schema.prisma       Full data model (see "Data model" below)
│   │   └── seed.ts              Seeds 5 teams, leads, members, sample projects
│   └── src/
│       ├── index.ts             Express app entry
│       ├── config/env.ts        Environment variable loading
│       ├── lib/prisma.ts        Shared Prisma client
│       ├── middleware/          auth (JWT), role (RBAC), error handling
│       ├── utils/               jwt.ts, password.ts (bcrypt)
│       ├── controllers/         One file per resource (auth, project, task, issue, team, user, notification, analytics, calendar)
│       └── routes/              Thin route definitions, mounted in routes/index.ts
│
└── frontend/                 React + Vite + TypeScript + Tailwind
    └── src/
        ├── main.tsx / App.tsx    Entry point, router
        ├── index.css              Design tokens (light + dark mode)
        ├── lib/
        │   ├── api.ts               Axios client with JWT + silent refresh
        │   ├── types.ts             Domain types mirroring the backend
        │   └── tone-map.ts          Priority/status/severity → color mapping
        ├── hooks/use-auth.tsx     Auth context (login/register/logout, current user)
        ├── routes/protected-route.tsx   Auth + role gating for routes
        ├── components/
        │   ├── ui/                  Button, Card, Badge, Avatar, StatusDot, ProgressRing, StatCard
        │   ├── layout/               Sidebar, Topbar, SearchBar, NotificationBell, AppShell
        │   ├── board/                 KanbanBoard, Column, TaskCard, StepChecklist, CommentSection, TimeLogSection
        │   ├── team/                  AvailabilityPicker, WorkloadBar
        │   ├── project/               NewProjectModal
        │   └── issue/                 ReportIssueModal
        └── pages/                   One file per route (dashboard, projects, board, teams, issues, calendar, analytics, task-detail, auth/*)
```

## Data model

The Prisma schema (`backend/prisma/schema.prisma`) models everything from
the spec: `Team`, `User` (role + team + availability), `Project`, `Task`,
`TaskStep` (granular progress), `TaskVersion` (edit history), `TimeLog`,
`Comment` (with `@mention` array), `Attachment`, `Issue` (severity + status),
`CalendarEvent`, `MeetingNote`, `Notification`, and `AuditLog`. Row-level
authorization is enforced in the Express middleware layer (`requireAuth`,
`requireRole`) rather than in Postgres, since the API is the only thing that
talks to the database directly.

## What's fully wired up vs. scaffolded

**Working end-to-end:** auth (register/login/refresh/logout, JWT + httpOnly
refresh cookie, bcrypt), role-based route protection, teams + roster +
availability + workload calculation, projects CRUD, tasks CRUD with
step-level progress toggling, comments with basic @mention parsing, time
logging, issue reporting and the team issue tracker, global search,
notifications (in-app), the Kanban board with persisted drag-and-drop,
analytics charts (project completion, weekly velocity, workload
distribution), and a month-view calendar built from task/project deadlines
plus manually created events.

**Scaffolded / intentionally simple, worth expanding:**
- File/screenshot upload on issues is a placeholder (stores a fake URL) —
  swap in S3, Cloudflare R2, or Supabase Storage when ready.
- Email delivery for notifications and password reset is mocked (logs to
  the server console) — swap in Resend, Postmark, or SES.
- Gantt/timeline view, project templates, and recurring-project automation
  have schema support (`ProjectTemplate`, `isRecurringWeekly`) but no UI yet.
- Audit log writes aren't wired into every mutation yet — the table and
  pattern are there (see `TaskVersion` for the equivalent on tasks).
- PDF/Excel export isn't implemented.

None of this blocks running the app end-to-end — sign up, create a project,
assign tasks, drag cards across the board, report a bug, and see it reflected
in analytics all work today.

## Local setup (without Docker)

**1. Database** — you need a Postgres instance. Easiest options: install
Postgres locally, or run just the `db` service from Docker Compose:
```bash
docker compose up db -d
```

**2. Backend**
```bash
cd backend
npm install
cp .env.example .env          # adjust DATABASE_URL if not using the default
npx prisma migrate dev --name init
npm run prisma:seed            # creates 5 teams + sample users + a project each
npm run dev                    # starts on http://localhost:4000
```

All seeded users share the password `password123`. Notable logins:
`pm@company.com` (Project Manager), `lead.hardware-testing@company.com` (Team
Lead), `john.hardware-testing@company.com` (Team Member) — same pattern for
the other 4 teams (`software-testing`, `bios-firmware`, `software-dev`, `rnd`).

**3. Frontend**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev                    # starts on http://localhost:5173
```

Visit `http://localhost:5173` and sign in with one of the seeded accounts, or
register a new one.

## Running everything with Docker Compose

```bash
docker compose up --build
```

This builds and starts Postgres, the API (port 4000), and the frontend
(port 5173) together. After the containers are up, run the seed once:
```bash
docker compose exec backend npm run prisma:seed
```

## Deploying

- **Database**: any managed Postgres (Supabase, Railway, RDS, Neon).
- **Backend**: Railway, Render, Fly.io, or any host that can run the
  provided Dockerfile — set the same env vars as `.env.example` plus your
  production `DATABASE_URL`, and run `npx prisma migrate deploy` on release
  (already wired into the Dockerfile's `CMD`).
- **Frontend**: Vercel, Netlify, or Cloudflare Pages for the static build
  (`npm run build` → `dist/`), or the provided Dockerfile anywhere else. Set
  `VITE_API_URL` to your deployed backend's `/api` URL.
- Update `CLIENT_ORIGIN` on the backend to your deployed frontend's origin
  so CORS and cookies work correctly.

## Suggested next steps

1. Wire real file storage for issue screenshots.
2. Connect a transactional email provider for notifications + password reset.
3. Build the Gantt/timeline view and project-template UI on top of the
   existing schema fields.
4. Add audit-log writes to the remaining mutations (project/issue changes).
5. Add PDF/Excel export for analytics and project reports.
