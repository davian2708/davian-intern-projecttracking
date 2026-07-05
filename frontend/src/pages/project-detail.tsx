import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { TASK_STATUS_TONE, PRIORITY_TONE, PROJECT_STATUS_TONE } from "@/lib/tone-map";
import { TaskStatus, ProjectStatus, Priority } from "@/lib/types";
import { format, parseISO } from "date-fns";

export function ProjectDetailPage() {
  const { id } = useParams();

  const { data: project } = useQuery({
    queryKey: ["project", id],
    queryFn: () => api.get(`/projects/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  if (!project) return null;

  const tasks = project.tasks ?? [];
  const progress = tasks.length
    ? Math.round((tasks.filter((t: any) => t.status === "COMPLETED").length / tasks.length) * 100)
    : 0;

  return (
    <div>
      <Topbar title={project.name} subtitle={project.team?.name} />

      <div className="grid grid-cols-3 gap-4 p-8">
        <Card className="col-span-2 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge tone={PRIORITY_TONE[project.priority as Priority]}>{project.priority}</Badge>
              <Badge tone={PROJECT_STATUS_TONE[project.status as ProjectStatus]}>
                {project.status.replace("_", " ")}
              </Badge>
            </div>
            <ProgressRing value={progress} />
          </div>

          {project.description && <p className="mb-4 text-sm text-muted">{project.description}</p>}

          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Tasks</h3>
          <div className="space-y-3">
            {tasks.map((task: any) => (
              <Link key={task.id} to={`/tasks/${task.id}`}>
                <div className="flex items-center justify-between rounded-sm border border-border p-3 hover:bg-bg">
                  <div>
                    <p className="text-sm font-medium text-ink">{task.title}</p>
                    <p className="text-xs text-muted">
                      {task.assignee?.name ?? "Unassigned"} &middot; Est. {task.estimatedHrs}h
                      {task.steps?.length > 0 && (
                        <> &middot; Step {task.steps.filter((s: any) => s.done).length} of {task.steps.length}</>
                      )}
                    </p>
                  </div>
                  <Badge tone={TASK_STATUS_TONE[task.status as TaskStatus]}>{task.status.replace("_", " ")}</Badge>
                </div>
              </Link>
            ))}
            {tasks.length === 0 && <p className="text-sm text-muted">No tasks yet.</p>}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">Details</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Deadline</dt>
                <dd className="text-ink">{project.deadline ? format(parseISO(project.deadline), "MMM d, yyyy") : "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Estimated hours</dt>
                <dd className="text-ink">{project.estimatedTotalHrs}h</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Actual hours</dt>
                <dd className="text-ink">{project.actualHrs}h</dd>
              </div>
            </dl>
          </Card>

          {project.meetingNotes?.length > 0 && (
            <Card className="p-5">
              <h3 className="mb-3 text-sm font-medium text-ink">Meeting notes</h3>
              <div className="space-y-3">
                {project.meetingNotes.map((note: any) => (
                  <div key={note.id}>
                    <p className="text-sm font-medium text-ink">{note.title}</p>
                    <p className="text-xs text-muted">{note.body}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
