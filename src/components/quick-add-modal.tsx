"use client";

import { FormEvent, useState } from "react";

export function QuickAddModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (title: string) => Promise<void>;
}) {
  const [title, setTitle] = useState("");

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit(title);
    setTitle("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Quick add</p>
        <h2 className="mt-3 font-mono text-2xl text-[var(--foreground)]">Add a task fast</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Task title"
            className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              className="h-11 rounded-2xl border border-[var(--inverse-bg)] bg-[var(--inverse-bg)] px-5 text-sm font-medium text-[var(--inverse-fg)] transition hover:opacity-85 active:scale-[0.98]"
            >
              Add Task
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-2xl border border-[var(--border)] px-5 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
