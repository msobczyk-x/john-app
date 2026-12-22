import type { DaySummary } from '../gamification/summary';
import { album } from '../life/album';
import { swapSpans } from '../life/goals';
import { goalTouches } from '../life/room';
import { DEFAULT_DAY } from '../life/schedule';
import { GOAL_VOICE, goalsRule } from '../life/story/goals';
import { MOMENTS_PER_DAY } from '../life/story/moments';
import { lifeStory } from '../life/story/story';
import type { GoalsInStory, LifeContext, LifeEvent } from '../life/story/types';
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

const days = (n: number, over: (i: number) => Partial<DaySummary> = () => ({})) =>
  Array.from({ length: n }, (_, i) => summary(i, over(i)));

function context(summaries: DaySummary[], goals?: Partial<GoalsInStory>): LifeContext {
  return {
    summaries,
    pay: [],
    streakAfterDay: {},
    career: {},
    baseline: null,
    day: DEFAULT_DAY,
    goals: goals && { ids: [], spans: {}, minutes: null, targets: {}, ...goals },
  };
}

type Moment = Extract<LifeEvent, { kind: 'moment' }>;
const lines = (events: LifeEvent[]) =>
  events.flatMap((e) => (e.kind === 'moment' && e.key.startsWith('goal:') ? [e as Moment] : []));
const milestones = (events: LifeEvent[]) =>
  events.flatMap((e) => (e.kind === 'goal' ? [[e.goal, e.milestone, e.day]] : []));
const moments = (events: LifeEvent[], day: string) =>
  events.flatMap((e) => (e.kind === 'moment' && e.day === day ? [e] : []));
const restless = { unlocksByBlock: { sleep: 1 } };

describe('goal lines', () => {
  it('says nothing without goals', () => {
    const plain = lifeStory(context(days(14)));
    expect(lines(plain)).toEqual([]);
    expect(milestones(plain)).toEqual([]);
    expect(lines(lifeStory(context(days(14), { ids: [] })))).toEqual([]);
    expect(goalsRule(context(days(14)))).toEqual([]);
  });

  it('speaks only about the goals the user picked', () => {
    const events = lifeStory(context(days(14), { ids: ['sleep-better'] }));
    expect(lines(events).every((e) => e.key.startsWith('goal:sleep-better:'))).toBe(true);
    expect(lines(events).length).toBeGreaterThan(0);
    expect(milestones(events).every(([goal]) => goal === 'sleep-better')).toBe(true);
  });

  it('marks the third kept night in a row, in John’s words', () => {
    // Sunday was restless, so the run starts Monday.
    const history = days(4, (i) => (i === 0 ? restless : {}));
    const [line] = lines(lifeStory(context(history, { ids: ['sleep-better'] })));
    expect(line).toEqual(
      expect.objectContaining({
        day: dayOf(3),
        key: 'goal:sleep-better:run',
        activity: 'sleeping',
      }),
    );
    expect(GOAL_VOICE['sleep-better'].run).toContain(line.text);
  });

  it('starts the run over after a restless night, but not after a day off', () => {
    const broken = days(5, (i) => (i === 2 ? restless : {}));
    expect(lines(lifeStory(context(broken, { ids: ['sleep-better'] })))).toEqual([]);
    const away = days(4, (i) => (i === 1 ? { vacation: true } : {}));
    expect(lines(lifeStory(context(away, { ids: ['sleep-better'] }))).map((e) => e.day)).toEqual([
      dayOf(3),
    ]);
  });

  it('tells the met line on the day the week’s target is reached, over a run line', () => {
    // Be present asks for 3 good days: the third is both a run and the target.
    const events = lifeStory(context(days(3), { ids: ['be-present'] }));
    expect(lines(events).map((e) => [e.day, e.key])).toEqual([[dayOf(2), 'goal:be-present:met']]);
  });

  it('tells one goal line a day, for the goal picked first', () => {
    const both = lifeStory(context(days(3), { ids: ['scroll-less', 'be-present'] }));
    expect(lines(both).map((e) => e.key)).toEqual(['goal:scroll-less:run']);
    const swapped = lifeStory(context(days(3), { ids: ['be-present', 'scroll-less'] }));
    expect(lines(swapped).map((e) => e.key)).toEqual(['goal:be-present:met']);
  });

  it('picks the same lines for the same history', () => {
    const ctx = context(days(28), { ids: ['sleep-better', 'focus-work'] });
    expect(goalsRule(ctx)).toEqual(goalsRule(ctx));
  });
});

describe('goal milestones', () => {
  it('adds each milestone once, on the day its kept week was met', () => {
    const events = lifeStory(context(days(28), { ids: ['be-present'] }));
    expect(milestones(events)).toEqual([
      ['be-present', 1, dayOf(2)],
      ['be-present', 2, dayOf(9)],
      ['be-present', 4, dayOf(23)],
    ]);
  });

  it('shows in the story stream after the day’s moments', () => {
    const story = lifeStory(context(days(3), { ids: ['be-present'] }));
    const onDay = story.filter((e) => e.day === dayOf(2)).map((e) => e.kind);
    expect(onDay.indexOf('goal')).toBeGreaterThan(onDay.lastIndexOf('moment'));
  });
});

describe('goal lines among the day’s moments', () => {
  it('take a slot within the daily cap, ahead of everyday lines', () => {
    const story = lifeStory(context(days(3), { ids: ['be-present'] }));
    const onDay = moments(story, dayOf(2));
    expect(onDay).toHaveLength(MOMENTS_PER_DAY);
    expect(onDay[0].key).toBe('goal:be-present:met');
  });

  it('are not told for a day that has not finished', () => {
    const history = days(3, (i) => (i === 2 ? { final: false } : {}));
    expect(lines(lifeStory(context(history, { ids: ['be-present'] })))).toEqual([]);
  });
});

describe('swapped goals', () => {
  // Be present met its first two weeks on days 2 and 9; the swap is that Thursday.
  const spans = swapSpans({}, 'be-present', 'sleep-better', dayOf(10));
  const ids = ['sleep-better'] as const;
  const story = lifeStory(context(days(28), { ids, spans }));

  it('keep the milestones, keepsake and photos they earned, and gain none', () => {
    const old = milestones(story).filter(([goal]) => goal === 'be-present');
    expect(old).toEqual([
      ['be-present', 1, dayOf(2)],
      ['be-present', 2, dayOf(9)],
    ]);
    expect(goalTouches(story, ids)).toContainEqual({ goal: 'be-present', level: 2 });
    const photos = album(story, ids).filter((p) => p.kind === 'goal' && p.goal === 'be-present');
    expect(photos.map((p) => p.day)).toEqual([dayOf(2), dayOf(9)]);
    expect(lines(story).filter((e) => e.key.includes('be-present') && e.day >= dayOf(10))).toEqual(
      [],
    );
  });

  it('give the new goal no line or milestone from before its first day', () => {
    const isNew = (e: LifeEvent) => JSON.stringify(e).includes('sleep-better') && e.day < dayOf(12);
    expect(story.filter(isNew)).toEqual([]);
    // Its first run is three nights long, counted from the swap.
    expect(lines(story).find((e) => e.key.includes('sleep-better'))?.day).toBe(dayOf(12));
  });

  it('start a run over after days the goal was not picked', () => {
    const away = swapSpans(spans, 'sleep-better', 'be-present', dayOf(11));
    const back = swapSpans(away, 'be-present', 'sleep-better', dayOf(13));
    const events = lifeStory(context(days(15), { ids, spans: back }));
    expect(lines(events).filter((e) => e.key === 'goal:sleep-better:run')).toEqual([]);
  });
});
