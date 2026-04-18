"use client";

import { Task, TaskLog, TaskStatus } from "@/lib/types";

export function TaskCard({
  task,
  log,
  onTrack,
  onViewHistory,
  onOpenFocus,
  carriedForward = false,
  selected = false,
  compact = false,
}: {
  task: Task;
  log: TaskLog | null;
  onTrack?: (task: Task, status: TaskStatus) => void;
  onViewHistory?: (task: Task) => void;
  onOpenFocus?: (task: Task) => void;
  carriedForward?: boolean;
  selected?: boolean;
  compact?: boolean;
}) {
  const state =
    log?.status === "done" ? "done" : log?.status === "not_done" ? "not_done" : "pending";
  const cardTone =
    state === "done"
      ? "border-emerald-700/70 bg-emerald-950/20"
      : state === "not_done"
        ? "border-zinc-600 bg-[var(--panel)] opacity-75"
        : "border-yellow-600/80 bg-yellow-950/10";

  return (
    <article
      onClick={() => onOpenFocus?.(task)}
      className={`rounded-3xl border p-5 transition hover:translate-y-[-1px] hover:shadow-[0_10px_24px_rgba(0,0,0,0.08)] ${
        selected ? "ring-1 ring-[var(--foreground)]" : ""
      } ${cardTone} ${onOpenFocus ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-mono text-lg text-[var(--foreground)]">{task.title}</h3>
          <p className="mt-2 text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{task.tracking_type.replace("_", " ")}</p>
          {carriedForward ? <p className="mt-2 text-xs uppercase tracking-[0.2em] text-yellow-500">Carried forward from yesterday</p> : null}
        </div>
        <div className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]">
          {state === "done" ? "Done" : state === "not_done" ? "Not done" : "Pending"}
        </div>
      </div>
      {task.description ? <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{task.description}</p> : null}
      {!compact && onTrack ? (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onTrack(task, "done");
            }}
            className="h-11 rounded-2xl border border-[var(--inverse-bg)] bg-[var(--inverse-bg)] text-sm font-medium text-[var(--inverse-fg)] transition hover:opacity-85 active:scale-[0.98]"
          >
            DONE
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onTrack(task, "not_done");
            }}
            className="h-11 rounded-2xl border border-[var(--border-strong)] bg-transparent text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--panel-2)] active:scale-[0.98]"
          >
            NOT DONE
          </button>
        </div>
      ) : null}
      {!compact && onViewHistory ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onViewHistory(task);
          }}
          className="mt-4 rounded-2xl border border-[var(--border)] px-3 py-2 text-xs uppercase tracking-[0.2em] text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
        >
          View history
        </button>
      ) : null}
      {log?.note ? <p className="mt-4 text-sm text-[var(--muted)]">Note: {log.note}</p> : null}
      {log?.reason ? <p className="mt-4 text-sm text-[var(--muted)]">Reason: {log.reason}</p> : null}
    </article>
  );
}
