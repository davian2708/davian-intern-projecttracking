import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Bug, AlertOctagon, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

const STATUS_COLORS: Record<string, string> = {
  PLANNED: "hsl(220 9% 60%)",
  IN_PROGRESS: "hsl(217 76% 52%)",
  BLOCKED: "hsl(6 72% 51%)",
  REVIEW: "hsl(271 50% 55%)",
  COMPLETED: "hsl(152 55% 38%)",
};

export function AnalyticsPage() {
  const { data: overview } = useQuery({
    queryKey: ["analytics", "overview"],
    queryFn: () => api.get("/analytics/overview").then((r) => r.data),
  });
  const { data: perWeek = [] } = useQuery({
    queryKey: ["analytics", "per-week"],
    queryFn: () => api.get("/analytics/tasks-per-week").then((r) => r.data),
  });
  const { data: workload = [] } = useQuery({
    queryKey: ["analytics", "workload"],
    queryFn: () => api.get("/analytics/workload-by-team").then((r) => r.data),
  });

  const projectPie = overview?.projectsByStatus?.map((p: any) => ({ name: p.status, value: p._count })) ?? [];
  const velocity = perWeek.map((w: any) => ({ week: format(new Date(w.week), "MMM d"), count: w.count }));

  return (
    <div>
      <Topbar title="Analytics" subtitle="Company-wide project and team performance" />

      <div className="grid grid-cols-3 gap-4 p-8 pb-0">
        <StatCard label="Open bugs" value={overview?.openIssues ?? 0} icon={Bug} tone="critical" />
        <StatCard label="Critical bugs" value={overview?.criticalIssues ?? 0} icon={AlertOctagon} tone="critical" />
        <StatCard label="Completed projects" value={overview?.completedProjects ?? 0} icon={CheckCircle2} tone="available" />
      </div>

      <div className="grid grid-cols-2 gap-4 p-8">
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Project completion by status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={projectPie} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                {projectPie.map((entry: any, i: number) => (
                  <Cell key={i} fill={STATUS_COLORS[entry.name] ?? "hsl(220 9% 60%)"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Tasks completed per week</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={velocity}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 16% 91%)" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} axisLine={{ stroke: "hsl(220 16% 89%)" }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="hsl(168 68% 26%)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Workload distribution by team</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={workload} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 16% 91%)" vertical={false} />
              <XAxis dataKey="team" tick={{ fontSize: 12 }} axisLine={{ stroke: "hsl(220 16% 89%)" }} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="capacity" fill="hsl(220 16% 89%)" radius={[4, 4, 0, 0]} maxBarSize={28} name="Capacity (hrs)" />
              <Bar dataKey="assigned" fill="hsl(168 68% 26%)" radius={[4, 4, 0, 0]} maxBarSize={28} name="Assigned (hrs)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
