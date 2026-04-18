export type TrackingType = "daily" | "weekly" | "custom" | "x_days";
export type TaskStatus = "done" | "not_done";
export type ViewName = "dashboard" | "tasks" | "calendar" | "analytics";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  tracking_type: TrackingType;
  days_of_week: number[] | null;
  custom_dates: string[] | null;
  start_date: string | null;
  end_date: string | null;
  x_days_interval: number | null;
  created_at: string;
}

export interface TaskLog {
  id: string;
  task_id: string;
  date: string;
  status: TaskStatus;
  note: string | null;
  reason: string | null;
}

export interface TaskFormValues {
  title: string;
  description: string;
  trackingType: TrackingType;
  daysOfWeek: number[];
  customDates: string[];
  startDate: string;
  endDate: string;
  xDaysInterval: number;
}

export interface AnalyticsSummary {
  weeklyCompletionRate: number;
  completedCount: number;
  missedCount: number;
  mostMissedTaskId: string | null;
  weeklyBars: {
    date: string;
    label: string;
    percentage: number;
  }[];
  insights: string[];
}

export interface StreakSummary {
  current: number;
  longest: number;
  missedYesterday: boolean;
}
