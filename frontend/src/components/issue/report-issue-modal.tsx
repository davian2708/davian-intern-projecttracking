import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Task } from "@/lib/types";
import { X, Paperclip } from "lucide-react";

// Static class strings (not built dynamically) so Tailwind's compiler can see them
const SEVERITY_OPTIONS = [
  { value: "CRITICAL", label: "Critical", activeClass: "border-critical bg-critical/10 text-critical" },
  { value: "HIGH", label: "High", activeClass: "border-high bg-high/10 text-high" },
  { value: "MEDIUM", label: "Medium", activeClass: "border-medium bg-medium/10 text-medium" },
  { value: "LOW", label: "Low", activeClass: "border-low bg-low/10 text-low" },
] as const;

export function ReportIssueModal({ task, onClose }: { task: Task; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<string>("MEDIUM");
  const [fileName, setFileName] = useState<string | null>(null);

  const createIssue = useMutation({
    mutationFn: () =>
      api.post("/issues", {
        title,
        description,
        severity,
        projectId: task.projectId,
        taskId: task.id,
        // Placeholder: real implementation would upload to storage and pass the resulting URL
        screenshotUrl: fileName ? `placeholder://${fileName}` : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      queryClient.invalidateQueries({ queryKey: ["task", task.id] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/30 px-4">
      <Card className="w-full max-w-md p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold tracking-tight">Report issue</h2>
          <button onClick={onClose} className="text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-4 text-xs text-muted">Linked to "{task.title}"</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            createIssue.mutate();
          }}
          className="space-y-3"
        >
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Error title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. BIOS fails to POST after firmware flash"
              className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Severity</label>
            <div className="flex gap-2">
              {SEVERITY_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setSeverity(opt.value)}
                  className={`rounded-sm border px-2.5 py-1 text-xs font-medium ${
                    severity === opt.value ? opt.activeClass : "border-border text-muted"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1.5 flex cursor-pointer items-center gap-2 text-xs font-medium text-muted">
              <Paperclip className="h-3.5 w-3.5" />
              {fileName ?? "Attach screenshot (placeholder)"}
              <input
                type="file"
                className="hidden"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
              />
            </label>
          </div>

          <Button className="w-full" type="submit" disabled={createIssue.isPending}>
            {createIssue.isPending ? "Submitting..." : "Submit report"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
