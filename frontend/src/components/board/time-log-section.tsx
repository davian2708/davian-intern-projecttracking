import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";

export function TimeLogSection({ taskId, timeLogs }: { taskId: string; timeLogs: any[] }) {
  const [hours, setHours] = useState("");
  const queryClient = useQueryClient();

  const logTime = useMutation({
    mutationFn: () => api.post(`/tasks/${taskId}/time-logs`, { hours: Number(hours) }),
    onSuccess: () => {
      setHours("");
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });

  const totalLogged = timeLogs.reduce((sum, l) => sum + l.hours, 0);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted">Time logged</h3>
        <span className="text-xs font-medium text-ink">{totalLogged}h total</span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (hours) logTime.mutate();
        }}
        className="mb-3 flex gap-2"
      >
        <input
          type="number"
          step="0.5"
          min="0"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          placeholder="Hours"
          className="w-24 rounded-sm border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <Button type="submit" variant="secondary" disabled={logTime.isPending}>
          Log time
        </Button>
      </form>

      <div className="space-y-1.5">
        {timeLogs.map((log) => (
          <div key={log.id} className="flex justify-between text-xs text-muted">
            <span>{log.user.name}</span>
            <span>{log.hours}h</span>
          </div>
        ))}
      </div>
    </div>
  );
}
