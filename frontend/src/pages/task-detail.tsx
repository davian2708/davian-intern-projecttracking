import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { StepChecklist } from "@/components/board/step-checklist";
import { CommentSection } from "@/components/board/comment-section";
import { TimeLogSection } from "@/components/board/time-log-section";
import { ReportIssueModal } from "@/components/issue/report-issue-modal";
import { PRIORITY_TONE, TASK_STATUS_TONE, SEVERITY_TONE } from "@/lib/tone-map";
import { TaskStatus, Priority } from "@/lib/types";
import { AlertTriangle } from "lucide-react";
import { format, parseISO } from "date-fns";

export function TaskDetailPage() {
  const { id } = useParams();
  const [showReportIssue, setShowReportIssue] = useState(false);

  const { data: task } = useQuery({
    queryKey: ["task", id],
    queryFn: () => api.get(`/tasks/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  if (!task) return null;

  return (
    <div>
      <Topbar title={task.title} subtitle={task.project?.name} />

      <div className="grid grid-cols-3 gap-4 p-8">
        <div className="col-span-2 space-y-4">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge tone={PRIORITY_TONE[task.priority as Priority]}>{task.priority}</Badge>
                <Badge tone={TASK_STATUS_TONE[task.status as TaskStatus]}>{task.status.replace("_", " ")}</Badge>
              </div>
              <Button variant="secondary" onClick={() => setShowReportIssue(true)}>
                <AlertTriangle className="h-4 w-4" />
                Report Issue
              </Button>
            </div>

            {task.description && <p className="mb-4 text-sm text-muted">{task.description}</p>}

            {task.dependsOn?.length > 0 && (
              <div className="mb-4">
                <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted">Depends on</h3>
                <div className="flex flex-wrap gap-1.5">
                  {task.dependsOn.map((dep: any) => (
                    <Badge key={dep.id} tone={TASK_STATUS_TONE[dep.status as TaskStatus]}>
                      {dep.title}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <StepChecklist taskId={task.id} steps={task.steps} />
          </Card>

          <Card className="p-5">
            <CommentSection taskId={task.id} comments={task.comments ?? []} />
          </Card>

          {task.issues?.length > 0 && (
            <Card className="p-5">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">Linked issues</h3>
              <div className="space-y-2">
                {task.issues.map((issue: any) => (
                  <div key={issue.id} className="flex items-center justify-between">
                    <span className="text-sm text-ink">{issue.title}</span>
                    <Badge tone={SEVERITY_TONE[issue.severity as keyof typeof SEVERITY_TONE]}>{issue.severity}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-medium text-ink">Details</h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Assignee</dt>
                <dd className="flex items-center gap-1.5 text-ink">
                  {task.assignee ? (
                    <>
                      <Avatar name={task.assignee.name} size="sm" />
                      {task.assignee.name}
                    </>
                  ) : (
                    "Unassigned"
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Deadline</dt>
                <dd className="text-ink">{task.deadline ? format(parseISO(task.deadline), "MMM d, yyyy") : "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Estimated</dt>
                <dd className="text-ink">{task.estimatedHrs}h</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Actual</dt>
                <dd className="text-ink">{task.actualHrs}h</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <TimeLogSection taskId={task.id} timeLogs={task.timeLogs ?? []} />
          </Card>
        </div>
      </div>

      {showReportIssue && <ReportIssueModal task={task} onClose={() => setShowReportIssue(false)} />}
    </div>
  );
}
