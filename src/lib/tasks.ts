import { AnalyticsSummary, StreakSummary, Task, TaskLog } from "@/lib/types";
import { addDays, daysBetween, fromDateKey, getDateRange, getStartOfWeek, getTodayKey, getYesterdayKey } from "@/lib/date";

export function isTaskScheduledForDate(task: Task, dateKey: string) {
  if (task.start_date && dateKey < task.start_date) {
    return false;
  }

  if (task.end_date && dateKey > task.end_date) {
    return false;
  }

  if (task.tracking_type === "daily") {
    return true;
  }

  if (task.tracking_type === "weekly") {
    const day = fromDateKey(dateKey).getDay();
    const normalized = day === 0 ? 7 : day;
    return task.days_of_week?.includes(normalized) ?? false;
  }

  if (task.tracking_type === "custom") {
    return task.custom_dates?.includes(dateKey) ?? false;
  }

  if (task.tracking_type === "x_days") {
    if (!task.start_date || !task.x_days_interval) {
      return false;
    }

    const diff = daysBetween(task.start_date, dateKey);
    return diff >= 0 && diff % task.x_days_interval === 0;
  }

  return false;
}

export function getTasksForDate(tasks: Task[], dateKey: string) {
  return tasks.filter((task) => isTaskScheduledForDate(task, dateKey));
}

export function getLogForTaskOnDate(logs: TaskLog[], taskId: string, dateKey: string) {
  return logs.find((log) => log.task_id === taskId && log.date === dateKey) ?? null;
}

export function getProgressForDate(tasks: Task[], logs: TaskLog[], dateKey: string) {
  const scheduled = getTasksForDate(tasks, dateKey);

  if (scheduled.length === 0) {
    return { total: 0, completed: 0, percentage: 0 };
  }

  const completed = scheduled.filter(
    (task) => getLogForTaskOnDate(logs, task.id, dateKey)?.status === "done",
  ).length;

  return {
    total: scheduled.length,
    completed,
    percentage: Math.round((completed / scheduled.length) * 100),
  };
}

export function getLogsForDate(logs: TaskLog[], dateKey: string) {
  return logs.filter((log) => log.date === dateKey);
}

export function buildAnalytics(tasks: Task[], logs: TaskLog[]): AnalyticsSummary {
  const today = getTodayKey();
  const weekStart = getStartOfWeek(today);
  const weeklyDates = getDateRange(weekStart, today);
  const weeklyScheduled = weeklyDates.flatMap((dateKey) =>
    getTasksForDate(tasks, dateKey).map((task) => `${dateKey}:${task.id}`),
  );
  const weeklyCompleted = weeklyDates.flatMap((dateKey) =>
    getTasksForDate(tasks, dateKey)
      .filter((task) => getLogForTaskOnDate(logs, task.id, dateKey)?.status === "done")
      .map((task) => `${dateKey}:${task.id}`),
  );

  const missedCounts = new Map<string, number>();
  let completedCount = 0;
  let missedCount = 0;

  logs.forEach((log) => {
    if (log.status === "done") {
      completedCount += 1;
      return;
    }

    missedCount += 1;
    missedCounts.set(log.task_id, (missedCounts.get(log.task_id) ?? 0) + 1);
  });

  let mostMissedTaskId: string | null = null;
  let highestMisses = 0;

  missedCounts.forEach((count, taskId) => {
    if (count > highestMisses) {
      highestMisses = count;
      mostMissedTaskId = taskId;
    }
  });

  const weeklyBars = weeklyDates.map((dateKey) => ({
    date: dateKey,
    label: fromDateKey(dateKey).toLocaleDateString("en-US", { weekday: "short" }),
    percentage: getProgressForDate(tasks, logs, dateKey).percentage,
  }));

  const insights: string[] = [];
  const weekdayMisses = new Map<string, number>();
  weeklyDates.forEach((dateKey) => {
    const missed = getTasksForDate(tasks, dateKey).filter(
      (task) => getLogForTaskOnDate(logs, task.id, dateKey)?.status === "not_done",
    ).length;

    if (missed > 0) {
      const label = fromDateKey(dateKey).toLocaleDateString("en-US", { weekday: "long" });
      weekdayMisses.set(label, (weekdayMisses.get(label) ?? 0) + missed);
    }
  });

  let busiestMissDay: string | null = null;
  let busiestMissCount = 0;
  weekdayMisses.forEach((count, day) => {
    if (count > busiestMissCount) {
      busiestMissCount = count;
      busiestMissDay = day;
    }
  });
  if (busiestMissDay && busiestMissCount > 1) {
    insights.push(`You tend to miss tasks more on ${busiestMissDay}s.`);
  }
  if (mostMissedTaskId) {
    const task = tasks.find((item) => item.id === mostMissedTaskId);
    if (task) {
      insights.push(`${task.title} was missed multiple times this week.`);
    }
  }
  if (insights.length === 0) {
    insights.push("Recent tracking looks steady. Keep the streak going.");
  }

  return {
    weeklyCompletionRate:
      weeklyScheduled.length === 0 ? 0 : Math.round((weeklyCompleted.length / weeklyScheduled.length) * 100),
    completedCount,
    missedCount,
    mostMissedTaskId,
    weeklyBars,
    insights,
  };
}

export function buildStreakSummary(tasks: Task[], logs: TaskLog[]): StreakSummary {
  const today = getTodayKey();
  const earliestTaskDate =
    tasks
      .map((task) => task.start_date ?? task.created_at.slice(0, 10))
      .sort()[0] ?? today;

  let cursor = earliestTaskDate;
  let currentStreak = 0;
  let longestStreak = 0;
  let running = 0;

  while (cursor <= today) {
    const scheduled = getTasksForDate(tasks, cursor);
    const completed = scheduled.length > 0 && scheduled.every((task) => getLogForTaskOnDate(logs, task.id, cursor)?.status === "done");

    if (scheduled.length === 0) {
      cursor = addDays(cursor, 1);
      continue;
    }

    if (completed) {
      running += 1;
      longestStreak = Math.max(longestStreak, running);
    } else {
      running = 0;
    }

    cursor = addDays(cursor, 1);
  }

  cursor = today;
  while (cursor >= earliestTaskDate) {
    const scheduled = getTasksForDate(tasks, cursor);
    const completed = scheduled.length > 0 && scheduled.every((task) => getLogForTaskOnDate(logs, task.id, cursor)?.status === "done");

    if (scheduled.length === 0) {
      cursor = addDays(cursor, -1);
      continue;
    }

    if (!completed) {
      break;
    }

    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  const yesterday = getYesterdayKey();
  const yesterdayTasks = getTasksForDate(tasks, yesterday);
  const missedYesterday =
    yesterdayTasks.length > 0 &&
    yesterdayTasks.some((task) => getLogForTaskOnDate(logs, task.id, yesterday)?.status !== "done");

  return {
    current: currentStreak,
    longest: longestStreak,
    missedYesterday,
  };
}

export function getDayStatus(tasks: Task[], logs: TaskLog[], dateKey: string) {
  const scheduled = getTasksForDate(tasks, dateKey);

  if (scheduled.length === 0) {
    return "empty";
  }

  const allDone = scheduled.every((task) => getLogForTaskOnDate(logs, task.id, dateKey)?.status === "done");
  return allDone ? "done" : "missed";
}

export function getDayIndicatorState(tasks: Task[], logs: TaskLog[], dateKey: string) {
  const scheduled = getTasksForDate(tasks, dateKey);

  if (scheduled.length === 0) {
    return "empty" as const;
  }

  let doneCount = 0;
  let notDoneCount = 0;

  scheduled.forEach((task) => {
    const status = getLogForTaskOnDate(logs, task.id, dateKey)?.status;
    if (status === "done") {
      doneCount += 1;
    } else if (status === "not_done") {
      notDoneCount += 1;
    }
  });

  if (doneCount > 0 && notDoneCount > 0) {
    return "mixed" as const;
  }

  if (doneCount === scheduled.length) {
    return "done" as const;
  }

  if (notDoneCount > 0 || doneCount > 0) {
    return "missed" as const;
  }

  return "pending" as const;
}

export function getRecentTaskHistory(taskId: string, logs: TaskLog[], limit = 7) {
  return logs
    .filter((log) => log.task_id === taskId)
    .sort((left, right) => right.date.localeCompare(left.date))
    .slice(0, limit);
}

export function wasTaskMissedYesterday(taskId: string, logs: TaskLog[]) {
  const yesterday = getYesterdayKey();
  return logs.some((log) => log.task_id === taskId && log.date === yesterday && log.status === "not_done");
}
