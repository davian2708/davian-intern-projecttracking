import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Search, FolderKanban, ListTodo, Users, Bug, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export function SearchBar() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ["search", q],
    queryFn: () => api.get("/search", { params: { q } }).then((r) => r.data),
    enabled: q.trim().length > 1,
  });

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const hasResults =
    data && (data.projects.length || data.tasks.length || data.users.length || data.teams.length || data.issues.length);

  return (
    <div ref={ref} className="relative w-80">
      <div className="flex items-center gap-2 rounded-sm border border-border bg-bg px-3 py-1.5">
        <Search className="h-3.5 w-3.5 text-muted" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search projects, tasks, people..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
        />
      </div>

      {open && q.trim().length > 1 && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-96 overflow-y-auto rounded-sm border border-border bg-surface py-1 shadow-raised">
          {!hasResults && <p className="px-3 py-2 text-sm text-muted">No results for "{q}"</p>}

          {data?.projects?.map((p: any) => (
            <ResultRow key={p.id} icon={FolderKanban} label={p.name} onClick={() => navigate(`/projects/${p.id}`)} />
          ))}
          {data?.tasks?.map((t: any) => (
            <ResultRow key={t.id} icon={ListTodo} label={t.title} onClick={() => navigate(`/tasks/${t.id}`)} />
          ))}
          {data?.teams?.map((t: any) => (
            <ResultRow key={t.id} icon={Building2} label={t.name} onClick={() => navigate(`/teams/${t.id}`)} />
          ))}
          {data?.users?.map((u: any) => (
            <ResultRow key={u.id} icon={Users} label={u.name} onClick={() => navigate(`/teams`)} />
          ))}
          {data?.issues?.map((i: any) => (
            <ResultRow key={i.id} icon={Bug} label={i.title} onClick={() => navigate(`/issues`)} />
          ))}
        </div>
      )}
    </div>
  );
}

function ResultRow({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn("flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm hover:bg-bg")}
    >
      <Icon className="h-3.5 w-3.5 text-muted" />
      {label}
    </button>
  );
}
