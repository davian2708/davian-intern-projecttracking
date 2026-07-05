import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

import { LogOut } from "lucide-react";
import {
  LayoutDashboard,
  KanbanSquare,
  Users,
  FolderKanban,
  Bug,
  Calendar,
  BarChart3,
  Activity,
} from "lucide-react";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/board", label: "Board", icon: KanbanSquare },
  { to: "/teams", label: "Teams", icon: Users },
  { to: "/issues", label: "Issues", icon: Bug },
  { to: "/calendar", label: "Calendar", icon: Calendar },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-ink">
          <Activity className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </span>
        <span className="font-display text-[15px] font-semibold tracking-tight">Pulse</span>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 px-3">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm font-medium transition-colors",
                  isActive ? "bg-accent-soft text-accent" : "text-muted hover:bg-bg hover:text-ink"
                )
              }
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-border px-3 py-3">
        <p className="px-3 pb-2 text-xs text-muted">
          {user?.name} &middot; {user?.role.replace("_", " ").toLowerCase()}
        </p>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-bg hover:text-ink"
        >
          <LogOut className="h-4 w-4" strokeWidth={2} />
          Log out
        </button>
      </div>
    </aside>
  );
}
