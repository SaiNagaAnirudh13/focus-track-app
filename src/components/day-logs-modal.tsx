"use client";

import { Task, TaskLog } from "@/lib/types";

export function DayLogsModal({
  open,
  dateKey,
  logs,
  tasks,
  onClose,
}: {
  open: boolean;
  dateKey: string | null;
  logs: TaskLog[];
  tasks: Task[];
  onClose: () => void;
}) {
  if (!open || !dateKey) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="w-full max-w-xl rounded-t-3xl border border-[var(--border)] bg-[var(--panel)] p-6 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Day details</p>
            <h2 className="mt-3 font-mono text-2xl text-[var(--foreground)]">{dateKey}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-2xl border border-[var(--border)] px-4 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
          >
            Close
          </button>
        </div>
        <div className="mt-6 space-y-3">
          {logs.length > 0 ? (
            logs.map((log) => {
              const task = tasks.find((item) => item.id === log.task_id);
              return (
                <article key={log.id} className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-mono text-base text-[var(--foreground)]">{task?.title ?? "Unknown task"}</h3>
                    <span className="text-sm text-[var(--muted)]">{log.status === "done" ? "Done" : "Not done"}</span>
                  </div>
                  {log.note ? <p className="mt-3 text-sm text-[var(--muted)]">Note: {log.note}</p> : null}
                  {log.reason ? <p className="mt-3 text-sm text-[var(--muted)]">Reason: {log.reason}</p> : null}
                </article>
              );
            })
          ) : (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 text-sm text-[var(--muted)]">
              No logs were recorded for this day.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
