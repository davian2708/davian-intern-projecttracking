import { AvailabilityStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLOR: Record<AvailabilityStatus, string> = {
  AVAILABLE: "bg-available",
  BUSY: "bg-busy",
  WORKING_FROM_HOME: "bg-away",
  ON_LEAVE: "bg-away",
  MEDICAL_LEAVE: "bg-away",
  TRAINING: "bg-away",
};

export function StatusDot({
  status,
  size = "md",
  pulse = false,
  className,
}: {
  status: AvailabilityStatus;
  size?: "sm" | "md";
  pulse?: boolean;
  className?: string;
}) {
  const dimension = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <span className={cn("relative inline-flex", dimension, className)}>
      <span className={cn("absolute inline-flex h-full w-full rounded-full", COLOR[status])} />
      {pulse && status === "AVAILABLE" && (
        <span className={cn("absolute inline-flex h-full w-full rounded-full animate-pulseRing", COLOR[status])} />
      )}
    </span>
  );
}
