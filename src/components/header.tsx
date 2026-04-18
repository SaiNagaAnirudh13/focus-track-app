import { ViewName } from "@/lib/types";

const titles: Record<ViewName, { title: string; subtitle: string }> = {
  dashboard: { title: "Dashboard", subtitle: "Today’s focus, momentum, and quick actions." },
  tasks: { title: "Tasks", subtitle: "Create and manage the habits you want to track." },
  calendar: { title: "Calendar", subtitle: "Look back across the month and inspect each day." },
  analytics: { title: "Analytics", subtitle: "Minimal insights that help you stay consistent." },
};

export function Header({ view }: { view: ViewName }) {
  const content = titles[view];

  return (
    <header className="border-b border-[var(--border)] px-5 py-5 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--muted)]">FocusTrack</p>
      <h1 className="mt-3 font-mono text-2xl text-[var(--foreground)] sm:text-3xl">{content.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">{content.subtitle}</p>
    </header>
  );
}
