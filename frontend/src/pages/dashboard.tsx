import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Project, Task, User } from "@/lib/types";
import { PRIORITY_TONE, PROJECT_STATUS_TONE } from "@/lib/tone-map";
import { FolderKanban, AlertTriangle, Users as UsersIcon, CheckCircle2 } from "lucide-react";
import { format, isToday, isPast, parseISO } from "date-fns";
import { useAuth } from "@/hooks/use-auth";

export function DashboardPage() {
  const { user } = useAuth();

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["projects"],
    queryFn: () => api.get("/projects").then((r) => r.data),
  });
  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["tasks", "mine"],
    queryFn: () => api.get("/tasks", { params: { assigneeId: user?.id } }).then((r) => r.data),
    enabled: !!user,
  });
  const { data: allUsers = [] } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () => api.get("/users").then((r) => r.data),
  });

  const activeProjects = projects.filter((p) => p.status !== "COMPLETED");
  const dueToday = tasks.filter((t) => t.deadline && isToday(parseISO(t.deadline)));
  const overdue = tasks.filter((t) => t.deadline && isPast(parseISO(t.deadline)) && t.status !== "COMPLETED");
  const upcoming = [...tasks]
    .filter((t) => t.deadline && t.status !== "COMPLETED")
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
    .slice(0, 5);
  const availableNow = allUsers.filter((u) => u.availability?.status === "AVAILABLE").length;
  const completedCount = tasks.filter((t) => t.status === "COMPLETED").length;

  return (
    <div>
      <Topbar title="Dashboard" subtitle={`Welcome back, ${user?.name ?? ""}`} />

      <div className="grid grid-cols-4 gap-4 p-8 pb-0">
        <StatCard label="Active projects" value={activeProjects.length} icon={FolderKanban} tone="active" />
        <StatCard label="Tasks due today" value={dueToday.length} icon={AlertTriangle} tone="critical" />
        <StatCard label="Available now" value={`${availableNow} / ${allUsers.length}`} icon={UsersIcon} tone="available" />
        <StatCard label="Completed (yours)" value={completedCount} icon={CheckCircle2} />
      </div>

      <div className="grid grid-cols-3 gap-4 p-8">
        <Card className="col-span-2 p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Active projects</h2>
          <div className="space-y-3">
            {activeProjects.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-ink">{p.name}</p>
                  <p className="text-xs text-muted">{p.team?.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={PRIORITY_TONE[p.priority]}>{p.priority}</Badge>
                  <Badge tone={PROJECT_STATUS_TONE[p.status]}>{p.status.replace("_", " ")}</Badge>
                </div>
              </div>
            ))}
            {activeProjects.length === 0 && <p className="text-sm text-muted">No active projects yet.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Upcoming deadlines</h2>
          <div className="space-y-3">
            {upcoming.map((t) => (
              <div key={t.id} className="flex items-start justify-between gap-2">
                <p className="text-sm leading-snug text-ink">{t.title}</p>
                <span className="shrink-0 text-xs text-muted">{format(parseISO(t.deadline!), "MMM d")}</span>
              </div>
            ))}
            {upcoming.length === 0 && <p className="text-sm text-muted">Nothing on the horizon.</p>}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4 px-8 pb-8">
        <Card className="col-span-2 p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Team availability</h2>
          <div className="flex flex-wrap gap-3">
            {allUsers.map((u) => (
              <div key={u.id} className="flex items-center gap-2 rounded-sm border border-border px-2.5 py-1.5">
                <Avatar name={u.name} status={u.availability?.status} size="sm" />
                <span className="text-xs text-ink">{u.name}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Needs attention</h2>
          <div className="space-y-3">
            {overdue.length === 0 && <p className="text-sm text-muted">Nothing overdue. Nice work.</p>}
            {overdue.map((t) => (
              <div key={t.id} className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium leading-snug text-ink">{t.title}</p>
                <Badge tone="critical">Overdue</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
