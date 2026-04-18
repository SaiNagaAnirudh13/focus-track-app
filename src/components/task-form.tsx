"use client";

import { FormEvent, useState } from "react";
import { Task, TaskFormValues, TrackingType } from "@/lib/types";

const defaultValues: TaskFormValues = {
  title: "",
  description: "",
  trackingType: "daily",
  daysOfWeek: [1, 2, 3, 4, 5],
  customDates: [],
  startDate: "",
  endDate: "",
  xDaysInterval: 2,
};

const weekdayOptions = [
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
  { label: "Sun", value: 7 },
];

export function toTaskFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? "",
    trackingType: task.tracking_type,
    daysOfWeek: task.days_of_week ?? [],
    customDates: task.custom_dates ?? [],
    startDate: task.start_date ?? "",
    endDate: task.end_date ?? "",
    xDaysInterval: task.x_days_interval ?? 2,
  };
}

export function TaskForm({
  editingTask,
  onSubmit,
  onCancel,
}: {
  editingTask: Task | null;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<TaskFormValues>(editingTask ? toTaskFormValues(editingTask) : defaultValues);

  const setTrackingType = (trackingType: TrackingType) => {
    setValues((current) => ({ ...current, trackingType }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit(values);
    setValues(defaultValues);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="mb-2 block text-sm text-[var(--muted)]">Title</span>
          <input
            required
            value={values.title}
            onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
            className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
          />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-2 block text-sm text-[var(--muted)]">Description</span>
          <textarea
            value={values.description}
            onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
            className="min-h-28 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
          />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-2 block text-sm text-[var(--muted)]">Tracking type</span>
          <select
            value={values.trackingType}
            onChange={(event) => setTrackingType(event.target.value as TrackingType)}
            className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="custom">Custom</option>
            <option value="x_days">Every X days</option>
          </select>
        </label>
        {(values.trackingType === "daily" || values.trackingType === "x_days") && (
          <>
            <label>
              <span className="mb-2 block text-sm text-[var(--muted)]">Start date</span>
              <div className="relative">
                <input
                  type="date"
                  value={values.startDate}
                  onChange={(event) => setValues((current) => ({ ...current, startDate: event.target.value }))}
                  className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
                />
              </div>
            </label>
            <label>
              <span className="mb-2 block text-sm text-[var(--muted)]">End date</span>
              <div className="relative">
                <input
                  type="date"
                  value={values.endDate}
                  onChange={(event) => setValues((current) => ({ ...current, endDate: event.target.value }))}
                  className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
                />
              </div>
            </label>
          </>
        )}
        {values.trackingType === "weekly" && (
          <div className="sm:col-span-2">
            <span className="mb-3 block text-sm text-[var(--muted)]">Days of week</span>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {weekdayOptions.map((day) => {
                const active = values.daysOfWeek.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() =>
                      setValues((current) => ({
                        ...current,
                        daysOfWeek: active
                          ? current.daysOfWeek.filter((value) => value !== day.value)
                          : [...current.daysOfWeek, day.value].sort(),
                      }))
                    }
                    className={`h-12 rounded-2xl border text-sm transition ${
                      active
                        ? "border-[var(--inverse-bg)] bg-[var(--inverse-bg)] text-[var(--inverse-fg)]"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)]"
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {values.trackingType === "custom" && (
          <label className="sm:col-span-2">
            <span className="mb-2 block text-sm text-[var(--muted)]">Custom dates</span>
            <input
              value={values.customDates.join(", ")}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  customDates: event.target.value
                    .split(",")
                    .map((part) => part.trim())
                    .filter(Boolean),
                }))
              }
              placeholder="2026-04-18, 2026-04-22"
              className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
            />
          </label>
        )}
        {values.trackingType === "x_days" && (
          <label>
            <span className="mb-2 block text-sm text-[var(--muted)]">Every how many days?</span>
            <input
              type="number"
              min={1}
              value={values.xDaysInterval}
              onChange={(event) =>
                setValues((current) => ({ ...current, xDaysInterval: Number(event.target.value) || 1 }))
              }
              className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
            />
          </label>
        )}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          className="h-11 rounded-2xl border border-[var(--inverse-bg)] bg-[var(--inverse-bg)] px-5 text-sm font-medium text-[var(--inverse-fg)] transition opacity-100 hover:opacity-85"
        >
          {editingTask ? "Update task" : "Create task"}
        </button>
        {editingTask ? (
          <button
            type="button"
            onClick={() => {
              setValues(defaultValues);
              onCancel();
            }}
            className="h-11 rounded-2xl border border-[var(--border)] px-5 text-sm text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
          >
            Cancel edit
          </button>
        ) : null}
      </div>
    </form>
  );
}
