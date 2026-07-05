import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Team } from "@/lib/types";
import { Users } from "lucide-react";

export function TeamsPage() {
  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["teams"],
    queryFn: () => api.get("/teams").then((r) => r.data),
  });

  return (
    <div>
      <Topbar title="Teams" subtitle="Five sub-teams across the org" />
      <div className="grid grid-cols-2 gap-4 p-8">
        {teams.map((team) => (
          <Link key={team.id} to={`/teams/${team.id}`}>
            <Card className="p-5 transition-shadow hover:shadow-raised">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-base font-semibold tracking-tight">{team.name}</h3>
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Users className="h-3.5 w-3.5" />
                  {team.members.length}
                </span>
              </div>
              <p className="mb-4 text-xs text-muted">Led by {team.lead?.name ?? "Unassigned"}</p>
              <div className="flex -space-x-1.5">
                {team.members.slice(0, 6).map((m) => (
                  <Avatar
                    key={m.id}
                    name={m.name}
                    status={m.availability?.status}
                    size="sm"
                    className="rounded-full ring-2 ring-surface"
                  />
                ))}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
