import { computeStreak } from '../gamification/streaks';
import type { DaySummary } from '../gamification/summary';
import { careerByDay, careerNow, MAX_RAISE, raiseFor, RANKS, rankFor } from '../life/career';
import { dailyPay, payBreakdown } from '../life/economy';
import { HOBBY_LEVELS, masteryNow } from '../life/mastery';
import type { LifeBlock } from '../life/schedule';
import { lifeStory } from '../life/story/story';
import type { LifeEvent } from '../life/story/types';

/** 2026-11-02 is a Monday. */
const start = (i: number) => new Date(2026, 10, 2 + i).getTime();
const dayOf = (i: number) => {
  const d = new Date(start(i));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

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

/** 10 h of work every day and 2 h of guitar every day: easy numbers to count. */
const PLAN: LifeBlock[] = [
  {
    id: 'work',
    kind: 'work',
    start: { hour: 8, minute: 0 },
    end: { hour: 18, minute: 0 },
    blocksDistractions: true,
  },
  {
    id: 'hobby',
    kind: 'hobby',
    start: { hour: 19, minute: 0 },
    end: { hour: 21, minute: 0 },
    blocksDistractions: false,
    hobby: 'guitar',
  },
];

const days = (count: number, over: (i: number) => Partial<DaySummary> = () => ({})) =>
  Array.from({ length: count }, (_, i) => summary(i, over(i)));

function story(summaries: DaySummary[]): LifeEvent[] {
  const streak = computeStreak(summaries);
  const career = careerByDay(summaries, PLAN);
  const pay = dailyPay({
    summaries,
    streakAfterDay: streak.afterDay,
    rankByDay: Object.fromEntries(Object.entries(career).map(([d, c]) => [d, c.rank])),
    baseline: 360,
    goal: null,
    day: PLAN,
    now: summaries.at(-1)!.start + 12 * 3600_000,
  });
  return lifeStory({
    summaries,
    pay,
    streakAfterDay: streak.afterDay,
    career,
    baseline: 360,
    day: PLAN,
  });
}

const promotions = (events: LifeEvent[]) =>
  events.flatMap((e) => (e.kind === 'promotion' ? [{ day: e.day, rank: e.rank }] : []));
const masteries = (events: LifeEvent[]) =>
  events.flatMap((e) =>
    e.kind === 'mastery' ? [{ day: e.day, hobby: e.hobby, level: e.level }] : [],
  );

describe('ranks', () => {
  it('climbs at the thresholds and caps the raise at 25%', () => {
    expect(rankFor(0).id).toBe('intern');
    expect(rankFor(39.9).id).toBe('intern');
    expect(rankFor(40).id).toBe('junior');
    expect(rankFor(120).id).toBe('associate');
    expect(rankFor(10_000).id).toBe('director');
    expect(RANKS.map((r) => raiseFor(r.id))).toEqual([0, 0.05, 0.1, 0.15, 0.2, 0.25]);
    expect(Math.max(...RANKS.map((r) => raiseFor(r.id)))).toBe(MAX_RAISE);
  });
});

describe('career', () => {
  it('counts calm work hours from finished days, going into each day', () => {
    const summaries = [...days(4), summary(4, { final: false })];
    const byDay = careerByDay(summaries, PLAN);
    expect(byDay[dayOf(0)]).toEqual({ hours: 0, rank: 'intern' });
    expect(byDay[dayOf(4)]).toEqual({ hours: 40, rank: 'junior' });
    expect(careerNow(summaries, PLAN)).toMatchObject({ hours: 40, rank: { id: 'junior' } });
    expect(careerNow(summaries, PLAN).next?.id).toBe('associate');
  });

  it('skips days with unlocks, emergency passes, vacation or settling in', () => {
    const summaries = [
      summary(0, { unlocks: 1 }),
      summary(1, { hardPasses: 1 }),
      summary(2, { vacation: true }),
      summary(3, { baseline: true }),
      summary(4),
    ];
    expect(careerNow(summaries, PLAN).hours).toBe(10);
  });

  it('skips work before John moved in', () => {
    const summaries = days(1);
    expect(careerNow(summaries, PLAN, start(0) + 13 * 3600_000).hours).toBe(5);
  });

  it('pays the raise from the day after the promotion', () => {
    const summaries = days(6);
    const career = careerByDay(summaries, PLAN);
    const pay = dailyPay({
      summaries,
      streakAfterDay: {},
      rankByDay: Object.fromEntries(Object.entries(career).map(([d, c]) => [d, c.rank])),
      baseline: null,
      goal: null,
      day: PLAN,
      now: start(6),
    });
    expect(pay.map((p) => p.rank)).toEqual([
      'intern',
      'intern',
      'intern',
      'intern',
      'junior',
      'junior',
    ]);
    expect(pay.map((p) => p.money)).toEqual([1000, 1000, 1000, 1000, 1050, 1050]);
  });

  it('keeps the golden 963 for an intern and pays a Junior 1011 on the same day', () => {
    const six: LifeBlock[] = [{ ...PLAN[0], end: { hour: 14, minute: 0 } }];
    const summaries = [summary(0), summary(1)];
    const input = {
      summaries,
      streakAfterDay: { [dayOf(0)]: 7 },
      baseline: 360,
      goal: null,
      day: six,
      now: start(2),
    };
    const intern = dailyPay({ ...input, rankByDay: {} })[1];
    const junior = dailyPay({ ...input, rankByDay: { [dayOf(1)]: 'junior' } })[1];
    expect(intern.money).toBe(963);
    expect(junior.money).toBe(1011);
    const b = payBreakdown(junior);
    expect(b.base + b.raiseBonus + b.improvementBonus + b.streakBonus - b.bonusLost).toBe(1011);
  });

  it('does not let unlocks trim the raise', () => {
    const summaries = [summary(0), summary(1, { unlocks: 9 })];
    const pay = dailyPay({
      summaries,
      streakAfterDay: { [dayOf(0)]: 7 },
      rankByDay: { [dayOf(1)]: 'junior' },
      baseline: 360,
      goal: null,
      day: PLAN,
      now: start(2),
    })[1];
    expect(pay.money).toBe(1050);
    const b = payBreakdown(pay);
    expect(b.raiseBonus).toBe(50);
    expect(b.base + b.raiseBonus + b.improvementBonus + b.streakBonus - b.bonusLost).toBe(1050);
  });
});

describe('promotion events', () => {
  it('fires once on the crossing day, never for intern, never on today', () => {
    const events = story([...days(11), summary(11, { final: false })]);
    expect(promotions(events)).toEqual([{ day: dayOf(3), rank: 'junior' }]);
    expect(promotions(story(days(3)))).toEqual([]);
    // Day 4 would cross 40 h, but it is still today.
    expect(promotions(story([...days(3), summary(3, { final: false })]))).toEqual([]);
  });

  it('waits longer when unlock days add nothing', () => {
    const events = story(days(6, (i) => (i === 1 ? { unlocks: 1 } : {})));
    expect(promotions(events)).toEqual([{ day: dayOf(4), rank: 'junior' }]);
  });
});

describe('hobby mastery', () => {
  const slip = { groups: [{ groupId: 'd', used: 300, limit: 240, reached: true }], success: false };

  it('counts only finished days with the free-time limit kept', () => {
    const summaries = [
      ...days(3),
      summary(3, slip),
      summary(4, { vacation: true }),
      summary(5, { final: false }),
    ];
    expect(masteryNow(summaries, PLAN, ['reading', 'guitar'])).toEqual({
      reading: { hours: 0, level: 1, title: 'Beginner', next: HOBBY_LEVELS[1] },
      guitar: { hours: 6, level: 1, title: 'Beginner', next: HOBBY_LEVELS[1] },
    });
  });

  it('levels gardening like any other hobby', () => {
    const garden = PLAN.map((b) =>
      b.kind === 'hobby' ? { ...b, hobby: 'gardening' as const } : b,
    );
    expect(masteryNow(days(3), garden, ['gardening']).gardening).toMatchObject({
      hours: 6,
      level: 1,
    });
  });

  it('fires each level once, on the day it is reached', () => {
    // Guitar is 2 h a day; day 2 is a slip, so the n-th practice day (n ≥ 3) is day n.
    const dayReaching = (hours: number) => dayOf(hours / 2);
    const [, hobbyist, regular] = HOBBY_LEVELS;
    const summaries = days(regular.hours / 2 + 1, (i) => (i === 2 ? slip : {}));
    expect(masteries(story(summaries))).toEqual([
      { day: dayReaching(hobbyist.hours), hobby: 'guitar', level: 2 },
      { day: dayReaching(regular.hours), hobby: 'guitar', level: 3 },
    ]);
    expect(masteryNow(summaries, PLAN, ['guitar']).guitar).toMatchObject({
      hours: regular.hours,
      level: 3,
      title: regular.title,
    });
  });
});
