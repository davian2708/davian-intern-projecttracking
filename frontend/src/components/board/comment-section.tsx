import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";

export function CommentSection({ taskId, comments }: { taskId: string; comments: any[] }) {
  const [body, setBody] = useState("");
  const queryClient = useQueryClient();

  const addComment = useMutation({
    mutationFn: () => {
      // naive @mention parse — matches "@Name" tokens; a real implementation
      // would resolve these against the team roster to get user IDs
      const mentions = [...body.matchAll(/@(\w+)/g)].map((m) => m[1]);
      return api.post(`/tasks/${taskId}/comments`, { body, mentions });
    },
    onSuccess: () => {
      setBody("");
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });

  return (
    <div>
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">Comments</h3>
      <div className="mb-3 space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="flex gap-2.5">
            <Avatar name={c.author.name} size="sm" />
            <div>
              <p className="text-sm text-ink">
                <span className="font-medium">{c.author.name}</span>{" "}
                <span className="text-xs text-muted">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
              </p>
              <p className="text-sm text-ink">{c.body}</p>
            </div>
          </div>
        ))}
        {comments.length === 0 && <p className="text-sm text-muted">No comments yet.</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (body.trim()) addComment.mutate();
        }}
        className="flex gap-2"
      >
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Leave a comment, @mention a teammate..."
          className="flex-1 rounded-sm border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <Button type="submit" variant="secondary" disabled={addComment.isPending}>
          Post
        </Button>
      </form>
    </div>
  );
}
