const DAY_MS = 86_400_000;

export function toDateKey(input: Date | string) {
  if (typeof input === "string") {
    return input;
  }

  const year = input.getFullYear();
  const month = String(input.getMonth() + 1).padStart(2, "0");
  const day = String(input.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromDateKey(dateKey: string) {
  return new Date(`${dateKey}T00:00:00`);
}

export function addDays(dateKey: string, amount: number) {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function getTodayKey() {
  return toDateKey(new Date());
}

export function getYesterdayKey() {
  return addDays(getTodayKey(), -1);
}

export function getStartOfWeek(dateKey: string) {
  const date = fromDateKey(dateKey);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  return toDateKey(date);
}

export function getDateRange(start: string, end: string) {
  const dates: string[] = [];
  let current = start;

  while (current <= end) {
    dates.push(current);
    current = addDays(current, 1);
  }

  return dates;
}

export function daysBetween(start: string, end: string) {
  return Math.floor((fromDateKey(end).getTime() - fromDateKey(start).getTime()) / DAY_MS);
}

export function formatMonthLabel(currentMonth: Date) {
  return currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function getMonthGrid(currentMonth: Date) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - startOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return {
      dateKey: toDateKey(date),
      isCurrentMonth: date.getMonth() === month,
    };
  });
}
