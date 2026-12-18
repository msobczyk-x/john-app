import { weekStart, WISHES, wishForWeek } from '../life/story/wishes';
import { DAY_MS } from '../time';

/** 2026-11-02 is a Monday. */
const monday = new Date(2026, 10, 2).getTime();
const mondayAfter = (weeks: number) => new Date(2026, 10, 2 + 7 * weeks).getTime();

describe('wish weeks', () => {
  it('starts every week on Monday at midnight', () => {
    expect(weekStart(monday + 3 * DAY_MS + 5 * 3600_000)).toBe(monday);
    expect(weekStart(monday + 6 * DAY_MS + 23 * 3600_000)).toBe(monday);
    expect(new Date(weekStart(Date.now())).getDay()).toBe(1);
  });

  it('rotates through every wish, the same way each time', () => {
    const weeks = Array.from({ length: WISHES.length }, (_, i) => wishForWeek(mondayAfter(i)).id);
    expect(new Set(weeks).size).toBe(WISHES.length);
    expect(wishForWeek(mondayAfter(WISHES.length)).id).toBe(weeks[0]);
    expect(wishForWeek(mondayAfter(1)).id).toBe(weeks[1]);
  });
});
