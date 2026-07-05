import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { ProgressRing } from "@/components/ui/progress-ring";
import { WorkloadBar } from "@/components/team/workload-bar";
import { AVAILABILITY_LABEL, TaskStatus } from "@/lib/types";
import { TASK_STATUS_TONE } from "@/lib/tone-map";
import { format, parseISO } from "date-fns";

export function TeamDetailPage() {
  const { id } = useParams();

  const { data: team } = useQuery({
    queryKey: ["team", id],
    queryFn: () => api.get(`/teams/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  if (!team) return null;

  const currentProject = team.projects?.[0];
  const progress =
    currentProject?.tasks?.length > 0
      ? Math.round(
          (currentProject.tasks.filter((t: any) => t.status === "COMPLETED").length / currentProject.tasks.length) * 100
        )
      : 0;

  return (
    <div>
      <Topbar title={team.name} subtitle={`Led by ${team.lead?.name ?? "Unassigned"}`} />

      <div className="grid grid-cols-3 gap-4 p-8">
        {currentProject && (
          <Card className="col-span-2 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted">Current weekly project</p>
                <h2 className="font-display text-lg font-semibold tracking-tight">{currentProject.name}</h2>
              </div>
              <ProgressRing value={progress} />
            </div>

            {currentProject.deadline && (
              <p className="mb-4 text-xs text-muted">
                Deadline: <span className="font-medium text-ink">{format(parseISO(currentProject.deadline), "EEEE, MMM d")}</span>
              </p>
            )}

            <div className="space-y-3">
              {currentProject.tasks?.map((task: any) => (
                <div key={task.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-ink">{task.title}</p>
                    <p className="text-xs text-muted">
                      Assigned to {task.assignee?.name ?? "Unassigned"} &middot; Est. {task.estimatedHrs}h
                      {task.steps?.length > 0 && (
                        <> &middot; Step {task.steps.filter((s: any) => s.done).length} of {task.steps.length}</>
                      )}
                    </p>
                  </div>
                  <Badge tone={TASK_STATUS_TONE[task.status as TaskStatus]}>{task.status.replace("_", " ")}</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card className="p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Availability</h2>
          <div className="space-y-3">
            {team.members.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Avatar name={m.name} status={m.availability?.status} size="sm" />
                  <span className="text-sm text-ink">{m.name}</span>
                </div>
                <span className="text-xs text-muted">{AVAILABILITY_LABEL[m.availability?.status as keyof typeof AVAILABILITY_LABEL] ?? "—"}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="px-8 pb-8">
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-medium text-ink">Workload this week</h2>
          <div className="space-y-4">
            {team.workload?.map((w: any) => (
              <WorkloadBar key={w.userId} name={w.name} capacityHrs={w.capacityHrs} assignedHrs={w.assignedHrs} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
