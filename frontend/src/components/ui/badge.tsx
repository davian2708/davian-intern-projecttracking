import { cn } from "@/lib/utils";
import { ReactNode } from "react";

// One fixed tone vocabulary used everywhere: priority, task/project status,
// and issue severity all draw from this same palette so color always means
// the same thing regardless of which entity it's attached to.
const TONE = {
  neutral: "bg-bg text-muted",
  critical: "bg-critical/10 text-critical",
  high: "bg-high/10 text-high",
  medium: "bg-medium/10 text-medium",
  low: "bg-low/10 text-low",
  completed: "bg-completed/10 text-completed",
  active: "bg-active/10 text-active",
  review: "bg-review/10 text-review",
  pending: "bg-pending/10 text-pending",
  available: "bg-available/10 text-available",
  busy: "bg-busy/10 text-busy",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof TONE;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-medium",
        TONE[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
