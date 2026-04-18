"use client";

import { formatMonthLabel, getMonthGrid } from "@/lib/date";
import { Task, TaskLog } from "@/lib/types";
import { getDayIndicatorState } from "@/lib/tasks";

export function CalendarGrid({
  currentMonth,
  tasks,
  logs,
  onChangeMonth,
  onSelectDay,
}: {
  currentMonth: Date;
  tasks: Task[];
  logs: TaskLog[];
  onChangeMonth: (nextMonth: Date) => void;
  onSelectDay: (dateKey: string) => void;
}) {
  const days = getMonthGrid(currentMonth);

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-4 sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onChangeMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
          className="h-10 rounded-2xl border border-[var(--border)] px-4 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
        >
          Prev
        </button>
        <h2 className="font-mono text-xl text-[var(--foreground)]">{formatMonthLabel(currentMonth)}</h2>
        <button
          type="button"
          onClick={() => onChangeMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
          className="h-10 rounded-2xl border border-[var(--border)] px-4 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
        >
          Next
        </button>
      </div>
      <div className="mb-3 grid grid-cols-7 gap-2 text-center text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {days.map((day) => {
          const indicator = getDayIndicatorState(tasks, logs, day.dateKey);
          const tone = day.isCurrentMonth ? "bg-[var(--background)] text-[var(--foreground)]" : "bg-[var(--background)] text-[var(--muted)]";

          return (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => onSelectDay(day.dateKey)}
              className={`relative aspect-square rounded-xl border border-[var(--border)] text-sm transition hover:border-[var(--border-strong)] hover:bg-[var(--panel-2)] ${tone} ${
                day.isCurrentMonth ? "" : "opacity-45"
              }`}
            >
              <span className="text-sm">{day.dateKey.slice(-2)}</span>
              {indicator !== "empty" ? (
                <span className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
                  {indicator === "done" ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                  {indicator === "missed" ? <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" /> : null}
                  {indicator === "pending" ? <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" /> : null}
                  {indicator === "mixed" ? (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
                    </>
                  ) : null}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
