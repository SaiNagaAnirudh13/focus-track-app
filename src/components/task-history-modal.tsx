"use client";

import { Task, TaskLog } from "@/lib/types";

export function TaskHistoryModal({
  task,
  logs,
  open,
  onClose,
}: {
  task: Task | null;
  logs: TaskLog[];
  open: boolean;
  onClose: () => void;
}) {
  if (!open || !task) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="w-full max-w-xl rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Recent history</p>
            <h2 className="mt-3 font-mono text-2xl text-[var(--foreground)]">{task.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
          >
            Close
          </button>
        </div>
        <div className="mt-6 space-y-3">
          {logs.length > 0 ? (
            logs.map((log) => (
              <article key={log.id} className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-sm text-[var(--foreground)]">{log.date}</p>
                  <span className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                    {log.status === "done" ? "Done" : "Not done"}
                  </span>
                </div>
                {log.note ? <p className="mt-3 text-sm text-[var(--muted)]">Note: {log.note}</p> : null}
                {log.reason ? <p className="mt-3 text-sm text-[var(--muted)]">Reason: {log.reason}</p> : null}
              </article>
            ))
          ) : (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 text-sm text-[var(--muted)]">
              No recent history yet for this task.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
