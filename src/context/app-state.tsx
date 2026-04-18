"use client";

import {
  useCallback,
  createContext,
  ReactNode,
  startTransition,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getSupabaseClient } from "@/lib/supabase";
import { getTodayKey } from "@/lib/date";
import { Task, TaskFormValues, TaskLog, TaskStatus, ViewName } from "@/lib/types";
import {
  buildAnalytics,
  buildStreakSummary,
  getLogsForDate,
  getProgressForDate,
  getTasksForDate,
} from "@/lib/tasks";
import { PostgrestError } from "@supabase/supabase-js";

type AppStateContextValue = {
  tasks: Task[];
  logs: TaskLog[];
  view: ViewName;
  setView: (view: ViewName) => void;
  loading: boolean;
  syncing: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  createTask: (values: TaskFormValues) => Promise<void>;
  updateTask: (taskId: string, values: TaskFormValues) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  saveTaskLog: (input: {
    taskId: string;
    date: string;
    status: TaskStatus;
    note?: string;
    reason?: string;
  }) => Promise<void>;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

function formatSupabaseError(error: unknown) {
  if (error instanceof PostgrestError) {
    return [error.message, error.details, error.hint].filter(Boolean).join(" | ");
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Sync failed.";
}

function mapTaskValues(values: TaskFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    tracking_type: values.trackingType,
    days_of_week: values.trackingType === "weekly" ? values.daysOfWeek : null,
    custom_dates: values.trackingType === "custom" ? values.customDates : null,
    start_date: values.startDate || null,
    end_date: values.endDate || null,
    x_days_interval: values.trackingType === "x_days" ? values.xDaysInterval : null,
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [view, setView] = useState<ViewName>("dashboard");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();
      const [tasksResult, logsResult] = await Promise.all([
        supabase.from("tasks").select("*").order("created_at", { ascending: true }),
        supabase.from("task_logs").select("*").order("date", { ascending: false }),
      ]);

      if (tasksResult.error) {
        throw tasksResult.error;
      }

      if (logsResult.error) {
        throw logsResult.error;
      }

      startTransition(() => {
        setTasks((tasksResult.data as Task[]) ?? []);
        setLogs((logsResult.data as TaskLog[]) ?? []);
      });
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void refreshData();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [refreshData]);

  const withSync = useCallback(async (operation: () => Promise<void>) => {
    setSyncing(true);
    setError(null);

    try {
      await operation();
    } catch (operationError) {
      setError(formatSupabaseError(operationError));
      await refreshData();
    } finally {
      setSyncing(false);
    }
  }, [refreshData]);

  const createTask = useCallback(async (values: TaskFormValues) => {
    const optimisticTask: Task = {
      id: `temp-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
      ...mapTaskValues(values),
    };

    setTasks((current) => [...current, optimisticTask]);

    await withSync(async () => {
      const { data, error: insertError } = await getSupabaseClient()
        .from("tasks")
        .insert(mapTaskValues(values))
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }

      setTasks((current) => current.map((task) => (task.id === optimisticTask.id ? (data as Task) : task)));
    });
  }, [withSync]);

  const updateTask = useCallback(async (taskId: string, values: TaskFormValues) => {
    const updates = mapTaskValues(values);

    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, ...updates } : task)));

    await withSync(async () => {
      const { error: updateError } = await getSupabaseClient().from("tasks").update(updates).eq("id", taskId);
      if (updateError) {
        throw updateError;
      }
    });
    await refreshData();
  }, [refreshData, withSync]);

  const deleteTask = useCallback(async (taskId: string) => {
    setTasks((current) => current.filter((task) => task.id !== taskId));
    setLogs((current) => current.filter((log) => log.task_id !== taskId));

    await withSync(async () => {
      const supabase = getSupabaseClient();
      const { error: logsError } = await supabase.from("task_logs").delete().eq("task_id", taskId);
      if (logsError) {
        throw logsError;
      }

      const { error: taskError } = await supabase.from("tasks").delete().eq("id", taskId);
      if (taskError) {
        throw taskError;
      }
    });
    await refreshData();
  }, [refreshData, withSync]);

  const saveTaskLog = useCallback(async ({
    taskId,
    date,
    status,
    note,
    reason,
  }: {
    taskId: string;
    date: string;
    status: TaskStatus;
    note?: string;
    reason?: string;
  }) => {
    const existing = logs.find((log) => log.task_id === taskId && log.date === date);
    const optimisticLog: TaskLog = {
      id: existing?.id ?? `temp-${crypto.randomUUID()}`,
      task_id: taskId,
      date,
      status,
      note: status === "done" ? note?.trim() || null : null,
      reason: status === "not_done" ? reason?.trim() || null : null,
    };

    setLogs((current) => {
      const rest = current.filter((log) => !(log.task_id === taskId && log.date === date));
      return [optimisticLog, ...rest];
    });

    await withSync(async () => {
      const { data, error: upsertError } = await getSupabaseClient()
        .from("task_logs")
        .upsert(
          {
            task_id: taskId,
            date,
            status,
            note: optimisticLog.note,
            reason: optimisticLog.reason,
          },
          { onConflict: "task_id,date" },
        )
        .select()
        .single();

      if (upsertError) {
        throw upsertError;
      }

      setLogs((current) => {
        const rest = current.filter((log) => !(log.task_id === taskId && log.date === date));
        return [(data as TaskLog), ...rest];
      });
    });
  }, [logs, withSync]);

  const value = useMemo(
    () => ({
      tasks,
      logs,
      view,
      setView,
      loading,
      syncing,
      error,
      refreshData,
      createTask,
      updateTask,
      deleteTask,
      saveTaskLog,
    }),
    [tasks, logs, view, loading, syncing, error, refreshData, createTask, updateTask, deleteTask, saveTaskLog],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within AppStateProvider.");
  }
  return context;
}

export function useDashboardData() {
  const { tasks, logs } = useAppState();
  const today = getTodayKey();

  return {
    today,
    scheduledToday: getTasksForDate(tasks, today),
    todayLogs: getLogsForDate(logs, today),
    progress: getProgressForDate(tasks, logs, today),
    streak: buildStreakSummary(tasks, logs),
    analytics: buildAnalytics(tasks, logs),
  };
}
