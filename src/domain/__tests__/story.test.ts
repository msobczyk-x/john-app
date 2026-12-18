import { computeStreak } from '../gamification/streaks';
import type { DaySummary } from '../gamification/summary';
import { careerByDay } from '../life/career';
import { dailyPay } from '../life/economy';
import { DEFAULT_DAY } from '../life/schedule';
import { MOMENTS } from '../life/story/moments';
import { eventsAfter, eventsOn, lifeStory, storyByDay } from '../life/story/story';
import type { LifeContext, LifeEvent } from '../life/story/types';
import { dayKey } from '../time';

/** 2026-11-02 is a Monday. */
const start = (i: number) => new Date(2026, 10, 2 + i).getTime();
const dayOf = (i: number) => dayKey(start(i));

function summary(i: number, over: Partial<DaySummary> = {}): DaySummary {
  return {
    day: dayOf(i),
    start: start(i),
    final: true,
    baseline: false,
    groups: [{ groupId: 'd', used: 180, limit: 240, reached: false }],
    totalUsed: 180,
    urgesResisted: 0,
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

function context(
  summaries: DaySummary[],
  baseline: number | null = 360,
  startedAt?: number,
): LifeContext {
  const streak = computeStreak(summaries);
  const career = careerByDay(summaries, DEFAULT_DAY);
  const pay = dailyPay({
    summaries,
    streakAfterDay: streak.afterDay,
    rankByDay: Object.fromEntries(Object.entries(career).map(([d, c]) => [d, c.rank])),
    baseline,
    goal: null,
    day: DEFAULT_DAY,
    now: summaries.at(-1)!.start + 12 * 3600_000,
  });
  return {
    summaries,
    pay,
    streakAfterDay: streak.afterDay,
    career,
    baseline,
    day: DEFAULT_DAY,
    startedAt,
  };
}

const moments = (events: LifeEvent[]) => events.filter((e) => e.kind === 'moment');
const achievements = (events: LifeEvent[]) =>
  events.flatMap((e) => (e.kind === 'achievement' ? [{ day: e.day, id: e.achievementId }] : []));

const slip = { groups: [{ groupId: 'd', used: 300, limit: 240, reached: true }], success: false };
const week = () => Array.from({ length: 10 }, (_, i) => summary(i, i === 3 ? slip : {}));

describe('lifeStory', () => {
  it('tells the same story for the same history', () => {
    const a = lifeStory(context(week()));
    const b = lifeStory(context(week()));
    expect(a).toEqual(b);
    expect(new Set(a.map((e) => e.id)).size).toBe(a.length);
  });

  it('gives every finished day one or two moments, and today none', () => {
    const summaries = [...week(), summary(10, { final: false })];
    const events = lifeStory(context(summaries));
    for (const s of summaries.filter((d) => d.final)) {
      const count = moments(eventsOn(events, s.day)).length;
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(2);
    }
    expect(eventsOn(events, dayOf(10))).toEqual([]);
  });

  it('tells every line of a kind before repeating one', () => {
    const reading = MOMENTS.find((m) => m.key === 'reading')!;
    const summaries = Array.from({ length: reading.lines.length * 2 }, (_, i) => summary(i));
    const texts = moments(lifeStory(context(summaries))).flatMap((m) =>
      m.kind === 'moment' && m.activity === 'reading' ? [m.text] : [],
    );
    const round = reading.lines.length;
    expect(new Set(texts.slice(0, round)).size).toBe(round);
    expect(texts.slice(round)).toEqual(texts.slice(0, round));
  });

  it('keeps events in day order', () => {
    const days = lifeStory(context(week())).map((e) => e.day);
    expect(days).toEqual([...days].sort());
  });

  it('sends John on vacation on a day off', () => {
    const events = lifeStory(context([summary(0), summary(1, { vacation: true, success: false })]));
    const day = moments(eventsOn(events, dayOf(1)));
    expect(day.length).toBeGreaterThan(0);
    expect(day.every((m) => m.kind === 'moment' && m.activity === 'vacation')).toBe(true);
  });

  it('is kind about a slip day', () => {
    const day = moments(eventsOn(lifeStory(context(week())), dayOf(3)));
    expect(day.length).toBeGreaterThan(0);
    for (const m of day) {
      if (m.kind !== 'moment') continue;
      expect(m.text).not.toMatch(/fail|lost|bad day|guilt|shame|sad|lazy|wasted|should have/i);
    }
  });

  it('writes the plan’s hobby into a good evening', () => {
    // Day 0 is a Monday; the default plan reads every evening.
    const day = moments(eventsOn(lifeStory(context([summary(0)])), dayOf(0)));
    expect(day.some((m) => m.kind === 'moment' && m.activity === 'reading')).toBe(true);
  });

  it('fires an achievement on the first qualifying day, once', () => {
    const summaries = [summary(0, slip), summary(1), summary(2), summary(3, slip), summary(4)];
    const first = achievements(lifeStory(context(summaries))).filter(
      (a) => a.id === 'first-good-day',
    );
    expect(first).toEqual([{ day: dayOf(1), id: 'first-good-day' }]);
  });

  it('fires the streak achievement on the seventh good day', () => {
    const summaries = Array.from({ length: 9 }, (_, i) => summary(i));
    const streak = achievements(lifeStory(context(summaries))).filter((a) => a.id === 'streak-7');
    expect(streak).toEqual([{ day: dayOf(6), id: 'streak-7' }]);
  });

  it('counts urges across days', () => {
    const summaries = [summary(0, { urgesResisted: 6 }), summary(1, { urgesResisted: 4 })];
    const urges = achievements(lifeStory(context(summaries))).filter((a) => a.id === 'urges-10');
    expect(urges).toEqual([{ day: dayOf(1), id: 'urges-10' }]);
  });
});

describe('calendar moments', () => {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, k) => summary(from + k));
  const daysOf = (events: LifeEvent[], key: string) =>
    events.filter((e) => e.id.endsWith(`:${key}`)).map((e) => e.day);

  it('notices the first day of a new season, once', () => {
    // Day 29 is 2026-12-01.
    expect(daysOf(lifeStory(context(range(25, 33))), 'winter')).toEqual(['2026-12-01']);
  });

  it("does not call John's first day a new season", () => {
    expect(daysOf(lifeStory(context(range(29, 33))), 'winter')).toEqual([]);
  });

  it('keeps Christmas from Christmas Eve to Boxing Day', () => {
    // Days 50 to 56 are 22 to 28 December.
    expect(daysOf(lifeStory(context(range(50, 56))), 'christmas')).toEqual([
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
    ]);
  });

  it('marks days with John, counting from the day he moved in', () => {
    const events = lifeStory(context(range(0, 99), 360, start(0) + 9 * 3600_000));
    const lines = events.filter((e) => e.id.endsWith(':anniversary'));
    expect(lines.map((e) => e.day)).toEqual([dayOf(29), dayOf(99)]);
    const texts = lines.map((e) => (e.kind === 'moment' ? e.text : ''));
    expect(texts[0]).toMatch(/\b30\b/);
    expect(texts[1]).toMatch(/\b100\b/);
    expect(texts.join()).not.toContain('{days}');
  });
});

describe('story selectors', () => {
  const events = lifeStory(context(week()));

  it('returns only unseen days', () => {
    expect(eventsAfter(events, null)).toEqual(events);
    expect(eventsAfter(events, dayOf(8)).every((e) => e.day === dayOf(9))).toBe(true);
  });

  it('groups by day, newest first', () => {
    const days = storyByDay(events).map((d) => d.day);
    expect(days[0]).toBe(dayOf(9));
    expect(days).toHaveLength(10);
  });
});

describe('moment copy', () => {
  it('has enough lines for every kind', () => {
    for (const m of MOMENTS) expect(m.lines.length).toBeGreaterThanOrEqual(4);
  });
});
