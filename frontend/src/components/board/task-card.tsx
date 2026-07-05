import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Link } from "react-router-dom";
import { Task } from "@/lib/types";
import { PRIORITY_TONE } from "@/lib/tone-map";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { CalendarDays, ListChecks } from "lucide-react";
import { format, isPast, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

export function TaskCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  const overdue = task.deadline ? isPast(parseISO(task.deadline)) && task.status !== "COMPLETED" : false;
  const doneSteps = task.steps.filter((s) => s.done).length;

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} {...attributes} {...listeners}>
      <Card className={cn("cursor-grab space-y-2.5 p-3.5 active:cursor-grabbing", isDragging && "opacity-50")}>
        <Link to={`/tasks/${task.id}`} onClick={(e) => isDragging && e.preventDefault()}>
          <p className="text-sm font-medium leading-snug text-ink hover:underline">{task.title}</p>
        </Link>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={PRIORITY_TONE[task.priority]}>{task.priority}</Badge>
          {task.steps.length > 0 && (
            <Badge tone="neutral">
              <ListChecks className="h-3 w-3" />
              {doneSteps}/{task.steps.length}
            </Badge>
          )}
        </div>

        <div className="flex items-center justify-between pt-0.5">
          {task.deadline ? (
            <span className={cn("flex items-center gap-1 text-xs", overdue ? "font-medium text-critical" : "text-muted")}>
              <CalendarDays className="h-3 w-3" />
              {format(parseISO(task.deadline), "MMM d")}
            </span>
          ) : (
            <span />
          )}
          {task.assignee ? (
            <Avatar name={task.assignee.name} size="sm" />
          ) : (
            <span className="text-xs text-muted">Unassigned</span>
          )}
        </div>
      </Card>
    </div>
  );
}
