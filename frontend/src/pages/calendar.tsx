import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const TYPE_TONE: Record<string, "critical" | "active" | "review" | "neutral"> = {
  task_deadline: "critical",
  project_deadline: "active",
  meeting: "review",
  testing_schedule: "active",
  release: "critical",
  holiday: "neutral",
};

export function CalendarPage() {
  const [month, setMonth] = useState(new Date());

  const { data } = useQuery({
    queryKey: ["calendar"],
    queryFn: () => api.get("/calendar").then((r) => r.data),
  });

  const items = useMemo(() => {
    if (!data) return [];
    return [
      ...data.events.map((e: any) => ({ ...e, type: e.type })),
      ...data.taskDeadlines,
      ...data.projectDeadlines,
    ].filter((i) => i.date);
  }, [data]);

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });

  return (
    <div>
      <Topbar title="Calendar" subtitle="Deadlines, meetings, testing schedules, releases, and holidays" />

      <div className="p-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold tracking-tight">{format(month, "MMMM yyyy")}</h2>
          <div className="flex gap-1">
            <button onClick={() => setMonth((m) => subMonths(m, 1))} className="rounded-sm border border-border p-1.5 hover:bg-bg">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => setMonth((m) => addMonths(m, 1))} className="rounded-sm border border-border p-1.5 hover:bg-bg">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <Card className="grid grid-cols-7 overflow-hidden">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="border-b border-r border-border p-2 text-center text-xs font-medium text-muted last:border-r-0">
              {d}
            </div>
          ))}
          {days.map((day) => {
            const dayItems = items.filter((i: any) => isSameDay(new Date(i.date), day));
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  "min-h-24 border-b border-r border-border p-1.5 last:border-r-0",
                  !isSameMonth(day, month) && "bg-bg/50 text-muted"
                )}
              >
                <span className="text-xs">{format(day, "d")}</span>
                <div className="mt-1 space-y-1">
                  {dayItems.slice(0, 3).map((item: any) => (
                    <Badge key={item.id} tone={TYPE_TONE[item.type] ?? "neutral"} className="block truncate">
                      {item.title}
                    </Badge>
                  ))}
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}
