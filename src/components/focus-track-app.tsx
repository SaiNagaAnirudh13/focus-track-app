"use client";

import { useEffect, useState } from "react";
import { AnalyticsPanel } from "@/components/analytics-panel";
import { CalendarGrid } from "@/components/calendar-grid";
import { DayLogsModal } from "@/components/day-logs-modal";
import { FocusModeModal } from "@/components/focus-mode-modal";
import { Header } from "@/components/header";
import { MobileTabs } from "@/components/mobile-tabs";
import { QuickAddModal } from "@/components/quick-add-modal";
import { RightPanel } from "@/components/right-panel";
import { Sidebar } from "@/components/sidebar";
import { TaskCard } from "@/components/task-card";
import { TaskForm } from "@/components/task-form";
import { TaskHistoryModal } from "@/components/task-history-modal";
import { TaskList } from "@/components/task-list";
import { useTheme } from "@/components/theme-provider";
import { Toast } from "@/components/toast";
import { TrackerModal } from "@/components/tracker-modal";
import { ThemeProvider } from "@/components/theme-provider";
import { AppStateProvider, useAppState, useDashboardData } from "@/context/app-state";
import { getLogsForDate, getLogForTaskOnDate, getRecentTaskHistory, wasTaskMissedYesterday } from "@/lib/tasks";
import { Task, TaskStatus } from "@/lib/types";

function FocusTrackContent() {
  const { theme, toggleTheme } = useTheme();
  const { tasks, logs, view, setView, loading, syncing, error, createTask, updateTask, deleteTask, saveTaskLog } =
    useAppState();
  const { today, scheduledToday, progress, streak, analytics } = useDashboardData();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalTask, setModalTask] = useState<Task | null>(null);
  const [modalStatus, setModalStatus] = useState<TaskStatus>("done");
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [historyTask, setHistoryTask] = useState<Task | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [focusTask, setFocusTask] = useState<Task | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const openTracker = (task: Task, status: TaskStatus) => {
    setModalTask(task);
    setModalStatus(status);
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    window.clearTimeout((showToast as typeof showToast & { timeout?: number }).timeout);
    (showToast as typeof showToast & { timeout?: number }).timeout = window.setTimeout(() => {
      setToastMessage(null);
    }, 1800);
  };

  const sortedTodayTasks = [...scheduledToday].sort((left, right) => {
    const leftStatus = getLogForTaskOnDate(logs, left.id, today)?.status;
    const rightStatus = getLogForTaskOnDate(logs, right.id, today)?.status;
    const rank = (status?: TaskStatus) => (status === "done" ? 2 : status === "not_done" ? 1 : 0);
    return rank(leftStatus) - rank(rightStatus);
  });

  const allDoneToday =
    sortedTodayTasks.length > 0 &&
    sortedTodayTasks.every((task) => getLogForTaskOnDate(logs, task.id, today)?.status === "done");

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ tasks, logs }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `focustrack-export-${today}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("Exported data");
  };

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") {
        return;
      }

      if (event.key.toLowerCase() === "a") {
        event.preventDefault();
        setQuickAddOpen(true);
        return;
      }

      const currentTask = sortedTodayTasks.find((task) => task.id === selectedTaskId) ?? sortedTodayTasks[0];
      if (!currentTask) {
        return;
      }

      if (event.key.toLowerCase() === "d") {
        event.preventDefault();
        openTracker(currentTask, "done");
      }

      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        openTracker(currentTask, "not_done");
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [sortedTodayTasks, selectedTaskId, quickAddOpen, modalTask]);

  return (
    <>
      <div className="fixed right-4 top-4 z-50">
        <button
          type="button"
          onClick={toggleTheme}
          className="min-w-28 rounded-full border border-[var(--border-strong)] bg-[var(--panel)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-sm transition hover:bg-[var(--panel-2)]"
        >
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
      </div>
      <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-3 sm:right-6">
        <button
          type="button"
          onClick={exportData}
          className="rounded-full border border-[var(--border)] bg-[var(--panel)] px-4 py-2 text-xs font-medium text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
        >
          Export Data
        </button>
        <button
          type="button"
          onClick={() => setQuickAddOpen(true)}
          className="h-12 rounded-full border border-[var(--inverse-bg)] bg-[var(--inverse-bg)] px-5 text-sm font-medium text-[var(--inverse-fg)] transition hover:opacity-85 active:scale-[0.98]"
        >
          + Add Task
        </button>
      </div>
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
        <MobileTabs view={view} onChange={setView} />
        <div className="flex min-h-screen">
          <Sidebar view={view} onChange={setView} />
          <main className="flex min-w-0 flex-1 flex-col">
            <Header view={view} />
            <div className="flex-1 px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
              {error ? <div className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 text-sm text-[var(--muted)]">{error}</div> : null}
              {syncing ? <div className="mb-6 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Syncing...</div> : null}
              {loading ? (
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6 text-[var(--muted)]">Loading your tasks and logs...</div>
              ) : null}

              {!loading && view === "dashboard" ? (
                <div className="space-y-5 sm:space-y-6">
                  <section className="grid gap-3 sm:gap-4 md:grid-cols-3">
                    <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
                      <p className="text-sm text-[var(--muted)]">Completed today</p>
                      <p className="mt-3 font-mono text-3xl text-[var(--foreground)] sm:text-4xl">{progress.percentage}%</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        {progress.completed} of {progress.total} tasks done
                      </p>
                      <div className="mt-4 h-2 rounded-full bg-[var(--panel-2)]">
                        <div className="h-2 rounded-full bg-[var(--foreground)] transition-all" style={{ width: `${progress.percentage}%` }} />
                      </div>
                    </article>
                    <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
                      <p className="text-sm text-[var(--muted)]">Current streak</p>
                      <p className="mt-3 font-mono text-2xl leading-tight text-[var(--foreground)] sm:text-3xl">🔥 {streak.current} day streak</p>
                      <p className="mt-2 text-sm text-[var(--muted)]">Longest streak: {streak.longest}</p>
                    </article>
                    <article className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-5 sm:p-6">
                      <p className="text-sm text-[var(--muted)]">Encouragement</p>
                      <p className="mt-3 text-base leading-7 text-[var(--foreground)] sm:text-lg">
                        {streak.missedYesterday ? "You missed yesterday. Continue today?" : "You are still in motion today."}
                      </p>
                    </article>
                  </section>

                  <section className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <h2 className="font-mono text-2xl text-[var(--foreground)]">Today</h2>
                      <p className="text-sm text-[var(--muted)]">{today}</p>
                    </div>
                    {sortedTodayTasks.length > 0 ? (
                      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-2">
                        {sortedTodayTasks.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            log={getLogForTaskOnDate(logs, task.id, today)}
                            onTrack={openTracker}
                            onViewHistory={setHistoryTask}
                            onOpenFocus={(clickedTask) => {
                              setFocusTask(clickedTask);
                              setSelectedTaskId(clickedTask.id);
                            }}
                            carriedForward={wasTaskMissedYesterday(task.id, logs)}
                            selected={selectedTaskId === task.id}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6 text-sm text-[var(--muted)]">
                        No tasks are scheduled today yet. Create one in the Tasks tab so the dashboard stays active.
                      </div>
                    )}
                    {allDoneToday ? (
                      <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-6 text-center">
                        <p className="font-mono text-xl text-[var(--foreground)]">All tasks completed today. Keep the streak going.</p>
                      </div>
                    ) : null}
                  </section>
                </div>
              ) : null}

              {!loading && view === "tasks" ? (
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <TaskForm
                    key={editingTask?.id ?? "new-task"}
                    editingTask={editingTask}
                    onCancel={() => setEditingTask(null)}
                    onSubmit={async (values) => {
                      if (editingTask) {
                        await updateTask(editingTask.id, values);
                        setEditingTask(null);
                        return;
                      }

                      await createTask(values);
                    }}
                  />
                  <div className="min-w-0">
                    <h2 className="mb-4 font-mono text-2xl text-[var(--foreground)]">All tasks</h2>
                    <TaskList tasks={tasks} onEdit={setEditingTask} onDelete={deleteTask} />
                  </div>
                </div>
              ) : null}

              {!loading && view === "calendar" ? (
                <CalendarGrid
                  currentMonth={currentMonth}
                  tasks={tasks}
                  logs={logs}
                  onChangeMonth={setCurrentMonth}
                  onSelectDay={setSelectedDay}
                />
              ) : null}

              {!loading && view === "analytics" ? <AnalyticsPanel analytics={analytics} tasks={tasks} /> : null}
            </div>
          </main>
          <RightPanel view={view} tasks={tasks} logs={logs} analytics={analytics} streak={streak} />
        </div>
      </div>

      <TrackerModal
        key={modalTask ? `${modalTask.id}-${modalStatus}` : "tracker-modal"}
        open={Boolean(modalTask)}
        task={modalTask}
        status={modalStatus}
        onClose={() => setModalTask(null)}
        onSubmit={async ({ note, reason }) => {
          if (!modalTask) {
            return;
          }

          await saveTaskLog({
            taskId: modalTask.id,
            date: today,
            status: modalStatus,
            note,
            reason,
          });
          showToast(modalStatus === "done" ? "Marked as done" : "Marked as not done");
        }}
      />
      {focusTask ? <FocusModeModal key={focusTask.id} task={focusTask} onClose={() => setFocusTask(null)} /> : null}
      <QuickAddModal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onSubmit={async (title) => {
          await createTask({
            title,
            description: "",
            trackingType: "daily",
            daysOfWeek: [1, 2, 3, 4, 5],
            customDates: [],
            startDate: "",
            endDate: "",
            xDaysInterval: 2,
          });
          showToast("Task added");
        }}
      />

      <TaskHistoryModal
        open={Boolean(historyTask)}
        task={historyTask}
        logs={historyTask ? getRecentTaskHistory(historyTask.id, logs) : []}
        onClose={() => setHistoryTask(null)}
      />

      <DayLogsModal
        open={Boolean(selectedDay)}
        dateKey={selectedDay}
        logs={selectedDay ? getLogsForDate(logs, selectedDay) : []}
        tasks={tasks}
        onClose={() => setSelectedDay(null)}
      />

      <Toast message={toastMessage} />
    </>
  );
}

export function FocusTrackApp() {
  return (
    <ThemeProvider>
      <AppStateProvider>
        <FocusTrackContent />
      </AppStateProvider>
    </ThemeProvider>
  );
}
