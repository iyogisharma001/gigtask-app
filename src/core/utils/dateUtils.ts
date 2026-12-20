const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Returns a Date truncated to local midnight (00:00:00.000).
 */
export function startOfLocalDay(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Formats a Date as YYYY-MM-DD in local time.
 */
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string or ISO string safely into a local Date.
 * Date-only strings are parsed in local time to prevent UTC offset shifts.
 */
export function parseDueDate(value: string): Date {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    return new Date(year, month, day, 23, 59, 59, 999);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Normalizes a Date or YYYY-MM-DD string into a canonical ISO string representing local end-of-day.
 */
export function normalizeDueDateIso(input: Date | string): string {
  const date = typeof input === 'string' ? parseDueDate(input) : input;
  const localEndOfDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999
  );
  return localEndOfDay.toISOString();
}

export function isValidDateInput(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function getDayDiffFromToday(
  dueDateIso: string,
  referenceDate: Date = new Date()
): number {
  const today = startOfLocalDay(referenceDate).getTime();
  const due = startOfLocalDay(parseDueDate(dueDateIso)).getTime();
  return Math.round((due - today) / (24 * 60 * 60 * 1000));
}

export function isDueToday(
  dueDateIso: string,
  referenceDate: Date = new Date()
): boolean {
  return getDayDiffFromToday(dueDateIso, referenceDate) === 0;
}

export function isOverdue(
  dueDateIso: string,
  completed: boolean,
  referenceDate: Date = new Date()
): boolean {
  if (completed) return false;
  return getDayDiffFromToday(dueDateIso, referenceDate) < 0;
}

export function formatDueDate(dueDateIso: string): string {
  const date = parseDueDate(dueDateIso);
  const weekday = WEEKDAY_SHORT[date.getDay()];
  const month = MONTH_SHORT[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
}

export function getRelativeDueLabel(
  dueDateIso: string,
  completed: boolean = false,
  referenceDate: Date = new Date()
): string {
  const diff = getDayDiffFromToday(dueDateIso, referenceDate);

  if (completed) {
    const d = parseDueDate(dueDateIso);
    return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
  }
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff < -1) return `${Math.abs(diff)}d overdue`;
  if (diff <= 6) return `In ${diff} days`;

  const d = parseDueDate(dueDateIso);
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
}

export function compareDueDatesAsc(aIso: string, bIso: string): number {
  const aTime = startOfLocalDay(parseDueDate(aIso)).getTime();
  const bTime = startOfLocalDay(parseDueDate(bIso)).getTime();
  return aTime - bTime;
}

export function addDays(days: number, from: Date = new Date()): Date {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  d.setDate(d.getDate() + days);
  return d;
}
