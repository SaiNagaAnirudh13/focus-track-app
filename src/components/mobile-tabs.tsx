"use client";

import { ViewName } from "@/lib/types";

const tabs: { id: ViewName; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "tasks", label: "Tasks" },
  { id: "calendar", label: "Calendar" },
  { id: "analytics", label: "Analytics" },
];

export function MobileTabs({ view, onChange }: { view: ViewName; onChange: (view: ViewName) => void }) {
  return (
    <div className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--background)]/95 px-3 py-3 backdrop-blur lg:hidden">
      <div className="grid grid-cols-4 gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-2xl px-2 py-3 text-xs transition ${
              view === tab.id
                ? "border border-[var(--border-strong)] bg-[var(--panel)] text-[var(--foreground)]"
                : "border border-[var(--border)] bg-[var(--panel)] text-[var(--muted)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
