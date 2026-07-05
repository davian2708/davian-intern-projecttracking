import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Issue, Severity } from "@/lib/types";
import { SEVERITY_TONE } from "@/lib/tone-map";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

const SEVERITIES: Severity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

export function IssuesPage() {
  const [filter, setFilter] = useState<Severity | "ALL">("ALL");
  const queryClient = useQueryClient();

  const { data: issues = [] } = useQuery<Issue[]>({
    queryKey: ["issues"],
    queryFn: () => api.get("/issues").then((r) => r.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/issues/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["issues"] }),
  });

  const filtered = filter === "ALL" ? issues : issues.filter((i) => i.severity === filter);

  return (
    <div>
      <Topbar title="Issues" subtitle={`${issues.filter((i) => i.status !== "RESOLVED").length} open issues`} />

      <div className="p-8">
        <div className="mb-5 flex gap-2">
          <button
            onClick={() => setFilter("ALL")}
            className={cn("rounded-sm border px-3 py-1.5 text-xs font-medium", filter === "ALL" ? "border-ink bg-ink text-white" : "border-border text-muted")}
          >
            All
          </button>
          {SEVERITIES.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn("rounded-sm border px-3 py-1.5 text-xs font-medium", filter === s ? "border-ink bg-ink text-white" : "border-border text-muted")}
            >
              {s}
            </button>
          ))}
        </div>

        <Card className="divide-y divide-border">
          {filtered.map((issue) => (
            <div key={issue.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{issue.title}</p>
                <p className="truncate text-xs text-muted">
                  {issue.project?.name} {issue.task && <>&middot; {issue.task.title}</>} &middot; reported by{" "}
                  {issue.reportedBy?.name} &middot; {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge tone={SEVERITY_TONE[issue.severity]}>{issue.severity}</Badge>
                <select
                  value={issue.status}
                  onChange={(e) => updateStatus.mutate({ id: issue.id, status: e.target.value })}
                  className="rounded-sm border border-border bg-surface px-2 py-1 text-xs outline-none"
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="WONT_FIX">Won't fix</option>
                </select>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p className="p-6 text-center text-sm text-muted">No issues here.</p>}
        </Card>
      </div>
    </div>
  );
}
