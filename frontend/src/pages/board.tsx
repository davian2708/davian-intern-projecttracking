import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Topbar } from "@/components/layout/topbar";
import { KanbanBoard } from "@/components/board/kanban-board";
import { Task } from "@/lib/types";

export function BoardPage() {
  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: () => api.get("/tasks").then((r) => r.data),
  });

  return (
    <div>
      <Topbar title="Board" subtitle="Drag a card to update its status" />
      <div className="p-8">
        <KanbanBoard tasks={tasks} />
      </div>
    </div>
  );
}
