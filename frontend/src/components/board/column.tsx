import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Task, TaskStatus, STATUS_LABEL } from "@/lib/types";
import { TaskCard } from "./task-card";
import { cn } from "@/lib/utils";

const DOT_TONE: Record<TaskStatus, string> = {
  PENDING: "bg-pending",
  IN_PROGRESS: "bg-active",
  BLOCKED: "bg-critical",
  REVIEW: "bg-review",
  COMPLETED: "bg-completed",
};

export function Column({ status, tasks }: { status: TaskStatus; tasks: Task[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex w-72 shrink-0 flex-col">
      <div className="mb-3 flex items-center gap-2 px-1">
        <span className={cn("h-2 w-2 rounded-full", DOT_TONE[status])} />
        <h3 className="text-sm font-medium text-ink">{STATUS_LABEL[status]}</h3>
        <span className="text-xs text-muted">{tasks.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={cn("flex min-h-[120px] flex-1 flex-col gap-2 rounded-md p-1.5 transition-colors", isOver && "bg-accent-soft/60")}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="rounded-md border border-dashed border-border p-4 text-center text-xs text-muted">No tasks here</div>
        )}
      </div>
    </div>
  );
}
