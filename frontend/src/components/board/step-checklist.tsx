import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { TaskStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export function StepChecklist({ taskId, steps }: { taskId: string; steps: TaskStep[] }) {
  const queryClient = useQueryClient();
  const doneCount = steps.filter((s) => s.done).length;

  const toggleStep = useMutation({
    mutationFn: ({ stepId, done }: { stepId: string; done: boolean }) =>
      api.patch(`/tasks/${taskId}/steps/${stepId}`, { done }),
    onMutate: async ({ stepId, done }) => {
      await queryClient.cancelQueries({ queryKey: ["task", taskId] });
      const previous = queryClient.getQueryData(["task", taskId]);
      queryClient.setQueryData<any>(["task", taskId], (old: any) => ({
        ...old,
        steps: old.steps.map((s: TaskStep) => (s.id === stepId ? { ...s, done } : s)),
      }));
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(["task", taskId], ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["task", taskId] }),
  });

  if (steps.length === 0) return null;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted">Progress</h3>
        <span className="text-xs font-medium text-ink">
          {doneCount} / {steps.length} complete
        </span>
      </div>
      <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-bg">
        <div
          className="h-full rounded-full bg-completed transition-all"
          style={{ width: `${(doneCount / steps.length) * 100}%` }}
        />
      </div>
      <div className="space-y-1.5">
        {[...steps].sort((a, b) => a.position - b.position).map((step) => (
          <button
            key={step.id}
            onClick={() => toggleStep.mutate({ stepId: step.id, done: !step.done })}
            className="flex w-full items-center gap-2.5 rounded-sm px-2 py-1.5 text-left hover:bg-bg"
          >
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border",
                step.done ? "border-completed bg-completed text-white" : "border-border"
              )}
            >
              {step.done && <Check className="h-3 w-3" />}
            </span>
            <span className={cn("text-sm", step.done ? "text-muted line-through" : "text-ink")}>{step.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
