import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Button } from "@/components/ui/button";
import { Project } from "@/lib/types";
import { PRIORITY_TONE, PROJECT_STATUS_TONE } from "@/lib/tone-map";
import { useAuth } from "@/hooks/use-auth";
import { NewProjectModal } from "@/components/project/new-project-modal";
import { Plus } from "lucide-react";

export function ProjectsPage() {
  const { user } = useAuth();
  const [showNew, setShowNew] = useState(false);

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["projects"],
    queryFn: () => api.get("/projects").then((r) => r.data),
  });

  return (
    <div>
      <Topbar title="Projects" subtitle={`${projects.length} projects across all teams`} />
      <div className="p-8">
        {user?.role === "PROJECT_MANAGER" && (
          <div className="mb-5 flex justify-end">
            <Button onClick={() => setShowNew(true)}>
              <Plus className="h-4 w-4" />
              New project
            </Button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {projects.map((p) => (
            <Link key={p.id} to={`/projects/${p.id}`}>
              <Card className="p-5 transition-shadow hover:shadow-raised">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-base font-semibold tracking-tight">{p.name}</h3>
                    <p className="mt-0.5 text-xs text-muted">{p.team?.name}</p>
                  </div>
                  <ProgressRing value={p.progress ?? 0} size={36} />
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Badge tone={PRIORITY_TONE[p.priority]}>{p.priority}</Badge>
                  <Badge tone={PROJECT_STATUS_TONE[p.status]}>{p.status.replace("_", " ")}</Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {showNew && <NewProjectModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
