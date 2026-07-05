import { cn } from "@/lib/utils";

export function WorkloadBar({
  name,
  capacityHrs,
  assignedHrs,
}: {
  name: string;
  capacityHrs: number;
  assignedHrs: number;
}) {
  const pct = capacityHrs ? Math.min((assignedHrs / capacityHrs) * 100, 100) : 0;
  const overCapacity = assignedHrs > capacityHrs;
  const remaining = Math.max(capacityHrs - assignedHrs, 0);

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-ink">{name}</span>
        <span className={cn("text-muted", overCapacity && "font-medium text-critical")}>
          {assignedHrs}h assigned &middot; {overCapacity ? "over capacity" : `${remaining}h remaining`}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-bg">
        <div
          className={cn("h-full rounded-full transition-all", overCapacity ? "bg-critical" : "bg-accent")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
