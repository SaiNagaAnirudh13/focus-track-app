"use client";

import { useEffect, useState } from "react";
import { Task } from "@/lib/types";

export function FocusModeModal({
  task,
  onClose,
}: {
  task: Task | null;
  onClose: () => void;
}) {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!running) {
      return;
    }

    const interval = window.setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  if (!task) {
    return null;
  }

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center">
      <div className="w-full max-w-2xl rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6 text-center shadow-xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Focus mode</p>
        <h2 className="mt-5 font-mono text-3xl text-[var(--foreground)] sm:text-4xl">{task.title}</h2>
        <div className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--background)] p-8">
          <p className="font-mono text-5xl text-[var(--foreground)] sm:text-6xl">
            {minutes}:{secs}
          </p>
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setRunning(true)}
            className="h-12 rounded-2xl border border-[var(--inverse-bg)] bg-[var(--inverse-bg)] px-5 text-sm font-medium text-[var(--inverse-fg)] transition hover:opacity-85 active:scale-[0.98]"
          >
            {running ? "Session Running" : "Start Session"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-2xl border border-[var(--border)] px-5 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
