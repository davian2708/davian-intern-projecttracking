import { Card } from "./card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "ink",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "ink" | "critical" | "available" | "active";
}) {
  return (
    <Card className="flex items-start justify-between p-4">
      <div>
        <p className="text-xs font-medium text-muted">{label}</p>
        <p className={cn("mt-1.5 font-display text-2xl font-semibold tracking-tight", `text-${tone}`)}>{value}</p>
      </div>
      <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-bg">
        <Icon className="h-4 w-4 text-muted" strokeWidth={2} />
      </span>
    </Card>
  );
}
