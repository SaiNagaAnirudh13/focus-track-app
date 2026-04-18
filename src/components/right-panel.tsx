import { Task, TaskLog, ViewName } from "@/lib/types";
import { getTodayKey } from "@/lib/date";
import { getLogForTaskOnDate } from "@/lib/tasks";
import { AnalyticsPanel } from "@/components/analytics-panel";
import { AnalyticsSummary, StreakSummary } from "@/lib/types";

export function RightPanel({
  view,
  tasks,
  logs,
  analytics,
  streak,
}: {
  view: ViewName;
  tasks: Task[];
  logs: TaskLog[];
  analytics: AnalyticsSummary;
  streak: StreakSummary;
}) {
  const today = getTodayKey();
  const firstThree = tasks.slice(0, 3);

  return (
    <aside className="hidden w-80 shrink-0 border-l border-[var(--border)] bg-[var(--background)] p-6 xl:block">
      {view === "analytics" ? (
        <div className="pt-20">
          <AnalyticsPanel analytics={analytics} tasks={tasks} />
        </div>
      ) : (
        <div className="space-y-4 pt-24">
          <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6">
            <p className="text-sm text-[var(--muted)]">Current streak</p>
            <p className="mt-3 font-mono text-4xl text-[var(--foreground)]">{streak.current}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">Longest: {streak.longest} days</p>
          </article>
          <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6">
            <p className="text-sm text-[var(--muted)]">Task snapshot</p>
            <div className="mt-4 space-y-3">
              {firstThree.map((task) => (
                <div key={task.id} className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="font-mono text-sm text-[var(--foreground)]">{task.title}</p>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {getLogForTaskOnDate(logs, task.id, today)?.status === "done" ? "Completed today" : "Pending today"}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}
    </aside>
  );
}
