import { dayKey } from '../time';

export const VACATION_LENGTHS = [1, 3, 7, 14] as const;

/** Day keys for `days` days off starting today. */
export function vacationDayKeys(now: number, days: number): string[] {
  const start = new Date(now);
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return dayKey(d.getTime());
  });
}

export function onVacation(vacationDays: string[], now: number): boolean {
  return vacationDays.includes(dayKey(now));
}

/** Ending a vacation keeps past days off (history stays true) and drops today and later. */
export function endVacation(vacationDays: string[], now: number): string[] {
  const today = dayKey(now);
  return vacationDays.filter((d) => d < today);
}

/** The last day of the current vacation, if one is running. */
export function vacationEnds(vacationDays: string[], now: number): string | null {
  if (!onVacation(vacationDays, now)) return null;
  const sorted = [...vacationDays].sort();
  let last = dayKey(now);
  for (const d of sorted) {
    if (d <= last) continue;
    const next = new Date(`${last}T12:00:00`);
    next.setDate(next.getDate() + 1);
    if (d !== dayKey(next.getTime())) break;
    last = d;
  }
  return last;
}
