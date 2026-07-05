import { AvailabilityStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { StatusDot } from "./status-dot";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export function Avatar({
  name,
  status,
  size = "md",
  className,
}: {
  name: string;
  status?: AvailabilityStatus;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dimension = { sm: "h-6 w-6 text-[10px]", md: "h-8 w-8 text-xs", lg: "h-11 w-11 text-sm" }[size];

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <span className={cn("flex items-center justify-center rounded-full bg-accent-soft font-medium text-accent", dimension)}>
        {initials(name)}
      </span>
      {status && (
        <StatusDot status={status} size="sm" className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-surface" />
      )}
    </span>
  );
}
