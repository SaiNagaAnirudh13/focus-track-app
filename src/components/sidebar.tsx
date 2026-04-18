"use client";

import { ViewName } from "@/lib/types";

const navItems: { id: ViewName; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "tasks", label: "Tasks" },
  { id: "calendar", label: "Calendar" },
  { id: "analytics", label: "Analytics" },
];

export function Sidebar({ view, onChange }: { view: ViewName; onChange: (view: ViewName) => void }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--background)] p-6 lg:flex lg:flex-col">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Workspace</p>
        <h2 className="mt-4 font-mono text-2xl text-[var(--foreground)]">FocusTrack</h2>
        <p className="mt-3 text-sm text-[var(--muted)]">A clean single-user tracker for showing up consistently.</p>
      </div>
      <nav className="mt-10 space-y-2">
        {navItems.map((item) => {
          const active = item.id === view;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`flex h-12 w-full items-center rounded-2xl px-4 text-left text-sm transition ${
                active
                  ? "border border-[var(--border-strong)] bg-[var(--panel)] text-[var(--foreground)]"
                  : "border border-transparent text-[var(--muted)] hover:border-[var(--border)] hover:bg-[var(--panel)] hover:text-[var(--foreground)]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
