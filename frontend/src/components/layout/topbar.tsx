import { AvailabilityPicker } from "@/components/team/availability-picker";
import { SearchBar } from "./search-bar";
import { NotificationBell } from "./notification-bell";
import { Avatar } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user } = useAuth();

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border bg-surface px-8 py-4">
      <div className="min-w-0">
        <h1 className="font-display text-lg font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <SearchBar />
        <AvailabilityPicker />
        <NotificationBell />
        {user && <Avatar name={user.name} status={user.availability?.status} />}
      </div>
    </header>
  );
}
