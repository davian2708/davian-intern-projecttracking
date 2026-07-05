import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/sidebar";

export function AppShell() {
  return (
    <div className="flex">
      <Sidebar />
      <main className="min-h-screen flex-1 bg-bg">
        <Outlet />
      </main>
    </div>
  );
}
