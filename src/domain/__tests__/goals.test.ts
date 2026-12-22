import type { DaySummary } from '../gamification/summary';
import { type CheckInInput, goalReviews } from '../life/check-in';
import {
  fullTarget,
  GOAL_IDS,
  GOALS,
  type GoalContext,
  type GoalId,
  goalProgress,
  goalWeeks,
  keptOn,
  milestoneDays,
  startingDay,
  swapSpans,
  withTarget,
} from '../life/goals';
import { DEFAULT_DAY } from '../life/schedule';

/** 2026-11-02 is a Monday. */
const start = (i: number) => new Date(2026, 10, 2 + i).getTime();
const dayOf = (i: number) => {
  const d = new Date(start(i));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** A day that keeps every goal. */
function good(i: number, over: Partial<DaySummary> = {}): DaySummary {
  return {
    day: dayOf(i),
    start: start(i),
    final: true,
    baseline: false,
    groups: [{ groupId: 'd', used: 120, limit: 240, reached: false }],
    totalUsed: 120,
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

const ctx: GoalContext = { plan: DEFAULT_DAY, goalMinutes: null };
const week = (from: number, over: (i: number) => Partial<DaySummary> = () => ({})) =>
  Array.from({ length: 7 }, (_, k) => good(from + k, over(from + k)));
const kept = (goal: keyof typeof GOALS, d: DaySummary, c = ctx) => keptOn(goal, d, c);

describe('kept days', () => {
  const monday = 0;
  const saturday = 5;
  const reached = { groups: [{ groupId: 'd', used: 300, limit: 240, reached: true }] };

  it('scroll less: the free-time limit held, and the personal goal when one is set', () => {
    expect(kept('scroll-less', good(monday))).toBe(true);
    expect(kept('scroll-less', good(monday, reached))).toBe(false);
    expect(kept('scroll-less', good(monday, { groups: [] }))).toBe(false);
    expect(kept('scroll-less', good(monday), { ...ctx, goalMinutes: 60 })).toBe(false);
    expect(kept('scroll-less', good(monday), { ...ctx, goalMinutes: 120 })).toBe(true);
  });

  it('sleep better: nothing unlocked during the sleep block', () => {
    expect(kept('sleep-better', good(monday))).toBe(true);
    expect(kept('sleep-better', good(monday, { unlocksByBlock: { work: 2 } }))).toBe(true);
    expect(kept('sleep-better', good(monday, { unlocksByBlock: { sleep: 1 } }))).toBe(false);
  });

  it('focus at work: a workday with no unlock during the work block', () => {
    expect(kept('focus-work', good(monday))).toBe(true);
    expect(kept('focus-work', good(monday, { unlocksByBlock: { work: 1 } }))).toBe(false);
    // The default plan has no work on Saturday.
    expect(kept('focus-work', good(saturday))).toBe(false);
  });

  it('more hobby time: a hobby block on a day the limit held', () => {
    expect(kept('more-hobby', good(monday))).toBe(true);
    expect(kept('more-hobby', good(monday, reached))).toBe(false);
    expect(kept('more-hobby', good(monday), { ...ctx, plan: [] })).toBe(false);
  });

  it('be present: a good day', () => {
    expect(kept('be-present', good(monday))).toBe(true);
    expect(kept('be-present', good(monday, { success: false }))).toBe(false);
  });
});

describe('goal weeks', () => {
  it('leaves out the settling-in week and counts only finished ordinary days', () => {
    const settling = week(0, () => ({ baseline: true }));
    const next = week(7, (i) => ({ vacation: i === 7, final: i !== 13 }));
    const weeks = goalWeeks('be-present', [...settling, ...next], ctx);
    expect(weeks).toHaveLength(1);
    // 7 days minus a vacation day and today (not final).
    expect(weeks[0].kept).toBe(5);
    expect(weeks[0].metOn).toBe(dayOf(10));
  });

  it('asks for less in the week settling in ends', () => {
    const days = week(0, (i) => ({ baseline: i < 4 }));
    const [w] = goalWeeks('scroll-less', days, ctx);
    // 3 of 7 days left: round(5 × 3/7) = 2.
    expect(w.target).toBe(2);
    expect(w.kept).toBe(3);
    expect(w.metOn).toBe(dayOf(5));
  });

  it('skips a week whose only days left have no work block', () => {
    // Settling in runs Monday to Friday; the weekend has no work.
    const days = week(0, (i) => ({ baseline: i < 5 }));
    expect(goalWeeks('focus-work', days, ctx)).toEqual([]);
    expect(goalWeeks('scroll-less', days, ctx)[0].target).toBe(1);
  });

  it('asks for less when days are taken off', () => {
    const days = week(0, (i) => ({ vacation: i < 3 }));
    const [w] = goalWeeks('scroll-less', days, ctx);
    // 4 of 7 days left: round(5 × 4/7) = 3, and all 4 were kept.
    expect(w).toEqual(expect.objectContaining({ target: 3, kept: 4, metOn: dayOf(5) }));
    expect(
      goalWeeks(
        'scroll-less',
        week(0, () => ({ vacation: true })),
        ctx,
      ),
    ).toEqual([]);
  });

  it('caps focus at the workdays in the plan and honours user targets', () => {
    expect(fullTarget('focus-work', {}, DEFAULT_DAY, start(0))).toBe(4);
    const set = (goal: keyof typeof GOALS, target: number) =>
      withTarget({}, goal, target, dayOf(0));
    expect(fullTarget('focus-work', set('focus-work', 7), DEFAULT_DAY, start(0))).toBe(5);
    expect(fullTarget('be-present', set('be-present', 0), DEFAULT_DAY, start(0))).toBe(1);
    expect(fullTarget('sleep-better', set('sleep-better', 6), DEFAULT_DAY, start(0))).toBe(6);
  });

  it('every goal has a default target and a title', () => {
    for (const id of GOAL_IDS) {
      expect(GOALS[id].target).toBeGreaterThan(0);
      expect(GOALS[id].title).not.toBe('');
    }
  });
});

describe('journey', () => {
  const slip = { unlocksByBlock: { sleep: 1 } };
  const keptWeek = (from: number) => week(from);
  const missedWeek = (from: number) => week(from, () => slip);

  it('reaches milestones at 1, 2 and 4 kept weeks that need not be in a row', () => {
    const days = [
      ...keptWeek(0),
      ...missedWeek(7),
      ...keptWeek(14),
      ...keptWeek(21),
      ...keptWeek(28),
    ];
    const at = (now: number) => goalProgress('sleep-better', days, ctx, start(now));
    const p = at(34);
    expect(p.keptWeeks).toBe(4);
    expect(p.milestones).toEqual([1, 2, 4]);
    expect(p.next).toBeNull();
    expect(p.week?.metOn).toBe(dayOf(32));

    const early = goalProgress('sleep-better', days.slice(0, 14), ctx, start(13));
    expect(early.milestones).toEqual([1]);
    expect(early.next).toBe(2);
    expect(early.week?.metOn).toBeNull();

    expect(milestoneDays('sleep-better', days, ctx)).toEqual([
      // The 5th kept night of each counted week.
      { milestone: 1, day: dayOf(4) },
      { milestone: 2, day: dayOf(18) },
      { milestone: 4, day: dayOf(32) },
    ]);
  });

  it('a missed week costs nothing', () => {
    const days = [...keptWeek(0), ...missedWeek(7), ...missedWeek(14)];
    expect(goalProgress('sleep-better', days, ctx, start(20)).milestones).toEqual([1]);
  });

  it('has no week while John is settling in', () => {
    const days = week(0, () => ({ baseline: true }));
    const p = goalProgress('be-present', days, ctx, start(3));
    expect(p.week).toBeNull();
    expect(p.keptWeeks).toBe(0);
  });
});

describe('startingDay', () => {
  const morning = (goals: Parameters<typeof startingDay>[1]) =>
    startingDay(DEFAULT_DAY, goals).find((b) => b.kind === 'morning')!.blocksDistractions;

  it('keeps the morning free of feeds when focus is a goal', () => {
    expect(morning(['focus-work'])).toBe(true);
    expect(morning(['sleep-better', 'focus-work'])).toBe(true);
    expect(morning(['sleep-better'])).toBe(false);
    expect(startingDay(DEFAULT_DAY, [])).toBe(DEFAULT_DAY);
  });
});

describe('paused goals', () => {
  const settled = (from: number) => week(from - 7, () => ({ baseline: true }));

  it('waits while every day this week is a settling-in day', () => {
    const days = week(0, (i) => ({ baseline: i <= 4 }));
    // Settling-in covered the whole work week, so focus has nothing to count yet.
    expect(goalProgress('focus-work', days, ctx, start(6))).toEqual(
      expect.objectContaining({ week: null, paused: 'settling' }),
    );
    expect(goalProgress('be-present', days, ctx, start(6)).paused).toBeNull();
  });

  it('is on days off when every countable day was vacation', () => {
    const days = [...settled(7), ...week(7, () => ({ vacation: true }))];
    expect(goalProgress('sleep-better', days, ctx, start(13)).paused).toBe('days-off');
  });

  it('has no time when John’s day has no block for the goal', () => {
    const plan = DEFAULT_DAY.filter((b) => b.kind !== 'work');
    const days = [...settled(7), ...week(7)];
    expect(goalProgress('focus-work', days, { ...ctx, plan }, start(9))).toEqual(
      expect.objectContaining({ week: null, paused: 'no-time', keptWeeks: 0 }),
    );
  });

  it('is not paused mid-week once days count', () => {
    const days = [...settled(7), ...week(7), good(14), good(15), good(16, { final: false })];
    expect(goalProgress('focus-work', days, ctx, start(16))).toEqual(
      expect.objectContaining({
        paused: null,
        week: expect.objectContaining({ kept: 2, target: 4, metOn: null }),
        keptWeeks: 1,
      }),
    );
  });
});

describe('target changes', () => {
  it('reach forward only, so a kept week and its milestone stay put', () => {
    const days = [...week(0), ...week(7, (i) => ({ success: i !== 9 && i !== 10 }))];
    const before = goalWeeks('be-present', days, ctx);
    // Raised to 5 from the second week: the first week stays kept at 3.
    const harder = withTarget({}, 'be-present', 5, dayOf(7));
    const after = goalWeeks('be-present', days, ctx, harder);
    expect(after[0]).toEqual(before[0]);
    expect(after[1]).toEqual(expect.objectContaining({ kept: 5, target: 5 }));
    expect(milestoneDays('be-present', days, ctx, harder)[0]).toEqual({
      milestone: 1,
      day: dayOf(2),
    });
  });

  it('replaces a change for the same or a later week', () => {
    const once = withTarget({}, 'focus-work', 3, dayOf(7));
    const twice = withTarget(
      withTarget(once, 'focus-work', 5, dayOf(14)),
      'focus-work',
      2,
      dayOf(7),
    );
    expect(twice['focus-work']).toEqual([{ target: 2, from: dayOf(7) }]);
    expect(fullTarget('focus-work', twice, DEFAULT_DAY, start(0))).toBe(4);
    expect(fullTarget('focus-work', twice, DEFAULT_DAY, start(14))).toBe(2);
  });
});

describe('swapped goals', () => {
  const twoWeeks = [...week(0), ...week(7)];
  const swapAt = (i: number) => ({
    ...ctx,
    spans: swapSpans({}, 'sleep-better', 'be-present', dayOf(i)),
  });

  it('count the new goal from its first day, against a smaller first target', () => {
    const swapped = swapAt(10);
    const today = [...week(0), good(7), good(8), good(9), good(10, { final: false })];
    const p = goalProgress('be-present', today, swapped, start(10));
    expect(p.keptWeeks).toBe(0);
    // 4 of 7 days left: round(3 × 4/7) = 2.
    expect(p.week).toEqual(expect.objectContaining({ kept: 0, target: 2 }));
    expect(goalWeeks('be-present', twoWeeks, swapped)).toEqual([
      expect.objectContaining({ kept: 4, metOn: dayOf(11) }),
    ]);
  });

  it('do not lower the old goal’s target, even by days off after the drop', () => {
    const off = week(7, (i) => ({ vacation: i > 11 }));
    const [, w] = goalWeeks('sleep-better', [...week(0), ...off], swapAt(11));
    expect(w).toEqual(expect.objectContaining({ kept: 4, target: 5, metOn: null }));
  });

  it('keep a week that a day off on the swap day had already met', () => {
    // Three kept nights, one missed, then away from Friday to Sunday: 5 × 4/7 asks for 3.
    const days = week(0, (i) => (i === 3 ? { unlocksByBlock: { sleep: 1 } } : { vacation: i > 3 }));
    expect(milestoneDays('sleep-better', days, ctx)).toEqual([{ milestone: 1, day: dayOf(2) }]);
    expect(milestoneDays('sleep-better', days, swapAt(6))).toEqual([
      { milestone: 1, day: dayOf(2) },
    ]);
  });

  it('carry on from the kept weeks when picked again', () => {
    const spans = swapSpans(swapAt(7).spans, 'be-present', 'sleep-better', dayOf(14));
    const days = [...twoWeeks, ...week(14)];
    expect(milestoneDays('sleep-better', days, { ...ctx, spans })).toEqual([
      { milestone: 1, day: dayOf(4) },
      { milestone: 2, day: dayOf(18) },
    ]);
  });

  it('wait for Monday when picked with no day left to count', () => {
    const spans = swapSpans({}, 'sleep-better', 'focus-work', dayOf(5));
    const at = (n: number, now: number) =>
      goalProgress('focus-work', twoWeeks.slice(0, n), { ...ctx, spans }, start(now));
    expect(at(6, 5)).toEqual(expect.objectContaining({ week: null, paused: 'picked-late' }));
    expect(at(8, 7).week).toEqual(expect.objectContaining({ kept: 1, target: 4 }));
  });
});

const days = (from: number, to: number, over: Partial<DaySummary> = {}) =>
  Array.from({ length: to - from }, (_, k) => good(from + k, over));

/** Monday morning after one finished week with nothing answered. */
const input = (goals: GoalId[], over: Partial<CheckInInput> = {}): CheckInInput => ({
  goals,
  summaries: [...days(0, 7), ...days(7, 8, { final: false })],
  ctx,
  targets: {},
  checkIns: {},
  now: start(7) + 9 * 3600_000,
  ...over,
});
const offer = (i: CheckInInput, choice: string) =>
  goalReviews(i)[0].offers.find((o) => o.choice === choice);

describe('goal reviews', () => {
  it('show last week’s kept days and move the target by one day from this week', () => {
    expect(goalReviews(input(['sleep-better', 'scroll-less', 'focus-work']))[1]).toEqual({
      goal: 'sleep-better',
      kept: 7,
      target: 5,
      short: false,
      answer: null,
      offers: [
        { week: dayOf(0), choice: 'keep' },
        { week: dayOf(0), choice: 'harder', target: 6, starts: dayOf(7) },
        { week: dayOf(0), choice: 'easier', target: 4, starts: dayOf(7) },
        { week: dayOf(0), choice: 'swap', to: 'more-hobby', starts: dayOf(7) },
        { week: dayOf(0), choice: 'swap', to: 'be-present', starts: dayOf(7) },
      ],
    });
  });

  it('move the full target when days off had shrunk the reviewed week’s', () => {
    const summaries = [...days(0, 3), ...days(3, 7, { vacation: true })];
    const [r] = goalReviews(input(['sleep-better'], { summaries }));
    expect([r.target, r.offers[2]]).toEqual([2, expect.objectContaining({ target: 4 })]);
  });

  it('do not offer a target out of bounds, or a swap with every goal picked', () => {
    const at = (goal: GoalId, target: number) =>
      input([goal], { targets: withTarget({}, goal, target, dayOf(0)) });
    expect(offer(at('sleep-better', 7), 'harder')).toBeUndefined();
    expect(offer(at('focus-work', 4), 'harder')).toEqual(expect.objectContaining({ target: 5 }));
    expect(offer(at('focus-work', 5), 'harder')).toBeUndefined();
    expect(offer(at('focus-work', 1), 'easier')).toBeUndefined();
    expect(offer(input([...GOAL_IDS]), 'swap')).toBeUndefined();
  });

  it('do not offer a swap to a goal John’s day has no time for', () => {
    const plan = DEFAULT_DAY.filter((b) => b.kind !== 'hobby');
    const swapsWith = (c: GoalContext) =>
      goalReviews(input(['sleep-better', 'focus-work'], { ctx: c }))[0].offers.flatMap((o) =>
        o.choice === 'swap' ? [o.to] : [],
      );
    expect(swapsWith(ctx)).toEqual(['scroll-less', 'more-hobby', 'be-present']);
    expect(swapsWith({ ...ctx, plan })).toEqual(['scroll-less', 'be-present']);
  });

  it('start a change next Monday when this week’s 3 days are met under either target', () => {
    const starts = (n: number) =>
      ['easier', 'harder'].map((choice) =>
        offer(input(['be-present'], { summaries: days(0, 7 + n), now: start(7 + n) }), choice),
      );
    const from = (i: number) => expect.objectContaining({ starts: dayOf(i) });
    expect(starts(1)).toEqual([from(7), from(7)]);
    expect(starts(2)).toEqual([from(14), from(7)]);
    expect(starts(3)).toEqual([from(14), from(14)]);
  });

  it('ask once per week, and again the next week', () => {
    const checkIns = { 'be-present': { week: dayOf(0), choice: 'keep' } } as const;
    expect(goalReviews(input(['be-present'], { checkIns }))).toEqual([
      expect.objectContaining({ kept: 7, answer: checkIns['be-present'], offers: [] }),
    ]);
    const next = input(['be-present'], { checkIns, summaries: days(0, 14), now: start(14) });
    expect(goalReviews(next)[0].answer).toBeNull();
    expect(offer(next, 'keep')).toEqual({ week: dayOf(7), choice: 'keep' });
  });

  it('keep a goal swapped away in this check-in, and leave out the one back in its place', () => {
    const swap = { week: dayOf(0), choice: 'swap', to: 'be-present', starts: dayOf(7) } as const;
    const earlier = swapSpans({}, 'be-present', 'sleep-better', dayOf(2));
    const spans = swapSpans(earlier, 'sleep-better', 'be-present', dayOf(7));
    const checkIns = { 'sleep-better': swap };
    const swapped = input(['scroll-less', 'be-present'], { checkIns, ctx: { ...ctx, spans } });
    const [other, ...rest] = goalReviews(swapped);
    expect(rest).toEqual([
      { goal: 'sleep-better', kept: 5, target: 4, short: true, answer: swap, offers: [] },
    ]);
    const offered = other.offers.flatMap((o) => (o.choice === 'swap' ? o.to : []));
    expect(offered).toEqual(['focus-work', 'more-hobby']);
    const next = goalReviews({ ...swapped, summaries: days(0, 14), now: start(14) });
    expect(next.map((r) => r.goal)).toEqual(['scroll-less', 'be-present']);
  });

  it('are empty for a partial, settling-in or fully away week', () => {
    const none = (summaries: DaySummary[]) => goalReviews(input(['be-present'], { summaries }));
    expect(none([])).toEqual([]);
    expect(none(days(7, 8, { final: false }))).toEqual([]);
    expect(none(days(0, 7, { baseline: true }))).toEqual([]);
    expect(none(days(0, 7, { vacation: true }))).toEqual([]);
  });
});
