"use client";

import { FormEvent, useState } from "react";
import { Task, TaskStatus } from "@/lib/types";

export function TrackerModal({
  open,
  task,
  status,
  onClose,
  onSubmit,
}: {
  open: boolean;
  task: Task | null;
  status: TaskStatus;
  onClose: () => void;
  onSubmit: (details: { note?: string; reason?: string }) => Promise<void>;
}) {
  const [value, setValue] = useState("");

  if (!open || !task) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit(status === "done" ? { note: value } : { reason: value });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 sm:items-center">
      <div className="w-full max-w-lg rounded-t-3xl border border-zinc-800 bg-zinc-950 p-6 sm:rounded-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-500">{status === "done" ? "Complete" : "Missed"}</p>
        <h2 className="mt-3 font-mono text-2xl text-white">{task.title}</h2>
        <p className="mt-2 text-sm text-zinc-400">
          {status === "done" ? "Add an optional note before saving." : "Tell your future self why this task was missed."}
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <textarea
            value={value}
            required={status === "not_done"}
            onChange={(event) => setValue(event.target.value)}
            placeholder={status === "done" ? "Optional note" : "Reason is required"}
            className="min-h-36 w-full rounded-2xl border border-zinc-800 bg-black px-4 py-3 text-white outline-none transition hover:border-zinc-700 focus:border-white"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              className="h-12 rounded-2xl border border-white bg-white px-5 text-sm font-medium text-black transition hover:bg-zinc-200"
            >
              Save
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-12 rounded-2xl border border-zinc-800 px-5 text-sm text-zinc-400 transition hover:border-zinc-700 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
