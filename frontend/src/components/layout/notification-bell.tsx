import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get("/notifications").then((r) => r.data),
    refetchInterval: 30_000,
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-8 w-8 items-center justify-center rounded-sm hover:bg-bg"
      >
        <Bell className="h-4 w-4 text-muted" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-critical text-[9px] font-medium text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1.5 w-80 rounded-sm border border-border bg-surface py-1 shadow-raised">
            <div className="border-b border-border px-3 py-2 text-xs font-medium text-muted">Notifications</div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 && (
                <p className="px-3 py-4 text-center text-sm text-muted">You're all caught up.</p>
              )}
              {notifications.map((n: any) => (
                <button
                  key={n.id}
                  onClick={() => markRead.mutate(n.id)}
                  className={cn(
                    "flex w-full flex-col items-start gap-0.5 border-b border-border px-3 py-2.5 text-left last:border-0 hover:bg-bg",
                    !n.read && "bg-accent-soft/40"
                  )}
                >
                  <span className="text-sm text-ink">{n.message}</span>
                  <span className="text-xs text-muted">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
