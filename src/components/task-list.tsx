"use client";

import { Task } from "@/lib/types";

export function TaskList({
  tasks,
  onEdit,
  onDelete,
}: {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6 text-sm text-[var(--muted)]">
        No tasks yet. Start by adding one.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <article key={task.id} className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-mono text-lg text-[var(--foreground)]">{task.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{task.description || "No description"}</p>
            </div>
            <p className="rounded-full border border-[var(--border)] px-3 py-1 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
              {task.tracking_type.replace("_", " ")}
            </p>
          </div>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="h-10 rounded-2xl border border-[var(--border-strong)] px-4 text-sm text-[var(--foreground)] transition hover:opacity-80"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="h-10 rounded-2xl border border-[var(--border)] px-4 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
