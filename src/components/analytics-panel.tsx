import { AnalyticsSummary, Task } from "@/lib/types";

export function AnalyticsPanel({ analytics, tasks }: { analytics: AnalyticsSummary; tasks: Task[] }) {
  const mostMissedTask = tasks.find((task) => task.id === analytics.mostMissedTaskId);

  return (
    <section className="space-y-4">
      <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <p className="text-sm text-[var(--muted)]">Weekly completion</p>
        <p className="mt-3 font-mono text-4xl text-[var(--foreground)]">{analytics.weeklyCompletionRate}%</p>
        <div className="mt-5 space-y-3">
          {analytics.weeklyBars.map((bar) => (
            <div key={bar.date} className="grid grid-cols-[40px_1fr_40px] items-center gap-3">
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{bar.label}</span>
              <div className="h-2 rounded-full bg-[var(--panel-2)]">
                <div className="h-2 rounded-full bg-[var(--foreground)] transition-all" style={{ width: `${bar.percentage}%` }} />
              </div>
              <span className="text-xs text-[var(--muted)]">{bar.percentage}%</span>
            </div>
          ))}
        </div>
      </article>
      <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <p className="text-sm text-[var(--muted)]">Completed vs missed</p>
        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-3xl text-[var(--foreground)]">{analytics.completedCount}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Completed</p>
          </div>
          <div>
            <p className="font-mono text-3xl text-[var(--foreground)]">{analytics.missedCount}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Missed</p>
          </div>
        </div>
      </article>
      <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <p className="text-sm text-[var(--muted)]">Most frequently missed</p>
        <p className="mt-3 font-mono text-xl text-[var(--foreground)]">{mostMissedTask?.title ?? "Nothing stands out yet"}</p>
      </article>
      <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <p className="text-sm text-[var(--muted)]">Pattern insights</p>
        <div className="mt-4 space-y-3">
          {analytics.insights.map((insight) => (
            <p key={insight} className="text-sm leading-6 text-[var(--foreground)]">
              {insight}
            </p>
          ))}
        </div>
      </article>
    </section>
  );
}
