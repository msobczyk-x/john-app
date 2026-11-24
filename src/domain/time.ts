export type ClockTime = { hour: number; minute: number };

/** Local calendar day as `YYYY-MM-DD`. */
export function dayKey(timestamp: number): string {
  const d = new Date(timestamp);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function startOfDay(timestamp: number): number {
  const d = new Date(timestamp);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Minutes from `start` to `end`, wrapping past midnight. */
export function intervalMinutes(start: ClockTime, end: ClockTime): number {
  const s = start.hour * 60 + start.minute;
  const e = end.hour * 60 + end.minute;
  return e > s ? e - s : 24 * 60 - s + e;
}
