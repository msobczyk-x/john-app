/** 1 = Sunday … 7 = Saturday, shown Monday first. */
export const WEEK: { day: number; short: string; long: string }[] = [
  { day: 2, short: 'M', long: 'Monday' },
  { day: 3, short: 'T', long: 'Tuesday' },
  { day: 4, short: 'W', long: 'Wednesday' },
  { day: 5, short: 'T', long: 'Thursday' },
  { day: 6, short: 'F', long: 'Friday' },
  { day: 7, short: 'S', long: 'Saturday' },
  { day: 1, short: 'S', long: 'Sunday' },
];

export function weekdaysLabel(days: number[] | undefined): string {
  if (!days || days.length === 7) return 'Every day';
  const set = new Set(days);
  if (set.size === 5 && [2, 3, 4, 5, 6].every((d) => set.has(d))) return 'Weekdays';
  if (set.size === 2 && set.has(1) && set.has(7)) return 'Weekends';
  return WEEK.filter((w) => set.has(w.day))
    .map((w) => w.long.slice(0, 3))
    .join(', ');
}
