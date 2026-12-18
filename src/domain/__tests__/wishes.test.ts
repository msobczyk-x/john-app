import { computeStreak } from '../gamification/streaks';
import type { DaySummary } from '../gamification/summary';
import { careerByDay } from '../life/career';
import { dailyPay, wallet } from '../life/economy';
import { DEFAULT_DAY } from '../life/schedule';
import { eventRewards, lifeStory } from '../life/story/story';
import type { LifeEvent } from '../life/story/types';
import { currentWish, WISHES, wishForWeek } from '../life/story/wishes';
import { weekStart } from '../life/weeks';
import { DAY_MS } from '../time';

/** 2026-11-02 is a Monday. */
const monday = new Date(2026, 10, 2).getTime();
const start = (i: number) => new Date(2026, 10, 2 + i).getTime();
const dayOf = (i: number) => `2026-11-${String(2 + i).padStart(2, '0')}`;
const mondayAfter = (weeks: number) => start(7 * weeks);
const BASELINE = 360;

/** A day that moves every wish one step: limit kept, no unlocks, 50% under baseline, one urge. */
function good(i: number, over: Partial<DaySummary> = {}): DaySummary {
  return {
    day: dayOf(i),
    start: start(i),
    final: true,
    baseline: false,
    groups: [{ groupId: 'd', used: 180, limit: 240, reached: false }],
    totalUsed: 180,
    urgesResisted: 1,
    unlocks: 0,
    unlocksByBlock: {},
    mediumUnlocks: 0,
    hardPasses: 0,
    brokeEnforcement: false,
    vacation: false,
    success: true,
    ...over,
  };
}

const slip = (i: number) =>
  good(i, {
    groups: [{ groupId: 'd', used: 400, limit: 240, reached: true }],
    totalUsed: 400,
    urgesResisted: 0,
    unlocks: 1,
    success: false,
  });

function story(summaries: DaySummary[]) {
  const streak = computeStreak(summaries);
  const career = careerByDay(summaries, DEFAULT_DAY);
  const pay = dailyPay({
    summaries,
    streakAfterDay: streak.afterDay,
    rankByDay: Object.fromEntries(Object.entries(career).map(([d, c]) => [d, c.rank])),
    baseline: BASELINE,
    goal: null,
    day: DEFAULT_DAY,
    now: summaries.at(-1)!.start + 12 * 3600_000,
  });
  const events = lifeStory({
    summaries,
    pay,
    streakAfterDay: streak.afterDay,
    career,
    baseline: BASELINE,
    day: DEFAULT_DAY,
  });
  return { pay, events };
}

const wishes = (events: LifeEvent[]) =>
  events.flatMap((e) => (e.kind === 'wish' ? [{ day: e.day, wish: e.wish }] : []));
const days = (count: number, make: (i: number) => DaySummary = good, from = 0) =>
  Array.from({ length: count }, (_, i) => make(from + i));

const wish = wishForWeek(monday);
const noon = (i: number) => start(i) + 12 * 3600_000;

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

  it('keeps every wish within reach of a week', () => {
    for (const w of WISHES) {
      expect(w.target).toBeGreaterThanOrEqual(3);
      expect(w.target).toBeLessThanOrEqual(5);
      expect(w.lifePoints).toBeGreaterThan(0);
    }
  });
});

describe('wishesRule', () => {
  it('comes true once, on the day the week reaches the target', () => {
    const { events } = story(days(7));
    expect(wishes(events)).toEqual([{ day: dayOf(wish.target - 1), wish: wish.id }]);
  });

  it('waits for today to end before it comes true', () => {
    const summaries = [...days(wish.target - 1), good(wish.target - 1, { final: false })];
    expect(wishes(story(summaries).events)).toEqual([]);
    expect(currentWish(summaries, BASELINE, noon(wish.target - 1))).toMatchObject({
      wish: { id: wish.id },
      weekStart: monday,
      progress: wish.target - 1,
      done: false,
    });
  });

  it('lets a missed week go without taking anything', () => {
    const summaries = days(7, slip);
    const { pay, events } = story(summaries);
    expect(wishes(events)).toEqual([]);
    expect(eventRewards(events)).toEqual({ lifePoints: 0 });
    const spent = { money: 0, lifePoints: 0 };
    expect(wallet(pay, spent, eventRewards(events))).toEqual(wallet(pay, spent, { lifePoints: 0 }));
  });

  it('does not count vacation days', () => {
    for (const w of WISHES)
      expect(
        w.progress(
          days(7, (i) => good(i, { vacation: true, success: false })),
          BASELINE,
        ),
      ).toBe(0);
    const summaries = [
      ...days(2, (i) => good(i, { vacation: true, success: false })),
      ...days(5, good, 2),
    ];
    expect(wishes(story(summaries).events)).toEqual([
      { day: dayOf(2 + wish.target - 1), wish: wish.id },
    ]);
  });

  it('pays the wish into the wallet', () => {
    const { pay, events } = story(days(7));
    // Every day in the history is finished, so every day's points are paid too.
    const daily = pay.reduce((sum, p) => sum + p.lifePoints, 0);
    expect(eventRewards(events)).toEqual({ lifePoints: wish.lifePoints });
    expect(wallet(pay, { money: 0, lifePoints: 0 }, eventRewards(events)).lifePoints).toBe(
      daily + wish.lifePoints,
    );
  });

  it('gives each week its own wish', () => {
    const { events } = story(days(14));
    const next = wishForWeek(mondayAfter(1));
    expect(wishes(events)).toEqual([
      { day: dayOf(wish.target - 1), wish: wish.id },
      { day: dayOf(7 + next.target - 1), wish: next.id },
    ]);
  });

  it('has no wish while every day of the week is settling in', () => {
    // Settling in runs Wednesday to the next Tuesday: the first week is all settling in.
    const summaries = days(5, (i) => good(i, { baseline: true }), 2);
    expect(wishes(story(summaries).events)).toEqual([]);
    expect(currentWish(summaries, BASELINE, noon(6))).toBeNull();
  });

  it('asks for less in the week settling in ends, so the first wish can come true', () => {
    // Monday and Tuesday of week 2 are the last settling-in days: 5 days are left.
    const summaries = [...days(7, (i) => good(i, { baseline: true }), 2), ...days(5, good, 9)];
    // That week wishes for 3 good days; 5 of 7 days left asks for 2.
    const wish = wishForWeek(mondayAfter(1));
    expect(wish).toMatchObject({ id: 'good-days', target: 3 });
    const target = 2;

    const status = currentWish(summaries, BASELINE, noon(13));
    expect(status).toMatchObject({ weekStart: mondayAfter(1), target, done: true });
    expect(wishes(story(summaries).events)).toEqual([
      { day: dayOf(9 + target - 1), wish: wish.id },
    ]);
  });

  it("names the week's own target in what the user does", () => {
    for (const w of WISHES) expect(w.how(2)).toContain('2');
  });

  it('asks for at least one thing when settling in ends on a Sunday', () => {
    // Settling in covers Monday to Saturday of week 2; only Sunday is left.
    const summaries = [...days(13, (i) => good(i, { baseline: true }), 0), good(13)];
    const status = currentWish(summaries, BASELINE, noon(13));
    expect(status).toMatchObject({ target: 1, progress: 1, done: true });
  });
});
