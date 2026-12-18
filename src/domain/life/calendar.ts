/**
 * What the calendar brings to John's life, read from a local day key
 * (`YYYY-MM-DD`). Seasons are the northern hemisphere's meteorological ones;
 * the southern hemisphere is not handled yet.
 */

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export type Holiday = 'christmas' | 'newYear';

/** Days with John worth a diary line. */
export const ANNIVERSARIES = [30, 100, 200, 365, 500, 730, 1000] as const;

function parts(day: string): { year: number; month: number; date: number } {
  return { year: +day.slice(0, 4), month: +day.slice(5, 7), date: +day.slice(8, 10) };
}

const SEASON_BY_MONTH: readonly Season[] = [
  'winter',
  'winter',
  'spring',
  'spring',
  'spring',
  'summer',
  'summer',
  'summer',
  'autumn',
  'autumn',
  'autumn',
  'winter',
];

export function seasonOf(day: string): Season {
  return SEASON_BY_MONTH[parts(day).month - 1];
}

/** The tree stands all of December. */
export function treeUp(day: string): boolean {
  return parts(day).month === 12;
}

export function holidayOn(day: string): Holiday | null {
  const { month, date } = parts(day);
  if (month === 12 && date >= 24 && date <= 26) return 'christmas';
  if ((month === 12 && date === 31) || (month === 1 && date === 1)) return 'newYear';
  return null;
}

/** Which day with John `day` is, counting the day he moved in (`movedIn`) as day 1. */
export function dayWithJohn(day: string, movedIn: string): number {
  const utc = (d: string) => {
    const { year, month, date } = parts(d);
    return Date.UTC(year, month - 1, date);
  };
  return Math.round((utc(day) - utc(movedIn)) / 86_400_000) + 1;
}
