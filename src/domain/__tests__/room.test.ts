import { computeStreak } from '../gamification/streaks';
import type { DaySummary } from '../gamification/summary';
import { careerByDay } from '../life/career';
import type { GoalId } from '../life/goals';
import { goalTouches, type LifeState, roomLife } from '../life/room';
import { DEFAULT_DAY } from '../life/schedule';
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
    urgesResisted: 2,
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

/** A day that breaks the streak and drags happiness down. */
const slip: Partial<DaySummary> = {
  groups: [{ groupId: 'd', used: 300, limit: 240, reached: true }],
  success: false,
  unlocks: 2,
};

function story(summaries: DaySummary[], goals: GoalId[] = []): LifeEvent[] {
  const streak = computeStreak(summaries);
  return lifeStory({
    summaries,
    pay: [],
    streakAfterDay: streak.afterDay,
    career: careerByDay(summaries, DEFAULT_DAY),
    baseline: 360,
    day: DEFAULT_DAY,
    goals: { ids: goals, minutes: null, spans: {}, targets: {} },
  });
}

const arrivals = (events: LifeEvent[]) =>
  events.flatMap((e) => (e.kind === 'visitor' ? [{ day: e.day, visitor: e.visitor }] : []));

const calm: LifeState = { streak: 0, glowingDays: 0, wishDone: false };
const SUMMER = '2027-07-10';

describe('roomLife', () => {
  it('brings the cat from a 3-day streak', () => {
    expect(roomLife({ ...calm, streak: 2 }, 'intern', {}, SUMMER).visitors).toEqual([]);
    expect(roomLife({ ...calm, streak: 3 }, 'intern', {}, SUMMER).visitors).toEqual(['cat']);
  });

  it('brings a friend once John has glowed 3 days running', () => {
    expect(roomLife({ ...calm, glowingDays: 2 }, 'intern', {}, SUMMER).visitors).toEqual([]);
    expect(roomLife({ ...calm, glowingDays: 3 }, 'intern', {}, SUMMER).visitors).toEqual([
      'friend',
    ]);
  });

  it("brings a bird once this week's wish came true", () => {
    expect(roomLife({ ...calm, wishDone: true }, 'intern', {}, SUMMER).visitors).toEqual(['bird']);
    expect(
      roomLife({ streak: 9, glowingDays: 3, wishDone: true }, 'intern', {}, SUMMER).visitors,
    ).toEqual(['cat', 'friend', 'bird']);
  });

  it.each([
    ['intern', 0],
    ['junior', 0],
    ['associate', 1],
    ['senior', 1],
    ['lead', 2],
    ['director', 2],
  ] as const)('gives a %s desk tier %i', (rank, tier) => {
    expect(roomLife(calm, rank, {}, SUMMER).desk).toBe(tier);
  });

  it('reads the season and the December tree from the day', () => {
    expect(roomLife(calm, 'intern', {}, SUMMER)).toMatchObject({ season: 'summer', tree: false });
    expect(roomLife(calm, 'intern', {}, '2026-12-18')).toMatchObject({
      season: 'winter',
      tree: true,
    });
    expect(roomLife(calm, 'intern', {}, '2027-01-05')).toMatchObject({
      season: 'winter',
      tree: false,
    });
  });

  it('shows a prop for each hobby John is a Regular at or better', () => {
    const life = roomLife(
      calm,
      'intern',
      {
        guitar: { level: 2 },
        reading: { level: 3 },
        painting: { level: 5 },
      },
      SUMMER,
    );
    expect(life.props).toEqual(['reading', 'painting']);
  });
});

describe('visitor events', () => {
  it('fires on the first finished day a visitor arrives, and never again', () => {
    // Streak hits 3 on day 2, breaks on day 3, is back at 3 on day 6.
    const days = Array.from({ length: 8 }, (_, i) => summary(i, i === 3 ? slip : {}));
    const cats = arrivals(story(days)).filter((a) => a.visitor === 'cat');
    expect(cats).toEqual([{ day: dayOf(2), visitor: 'cat' }]);
  });

  it('does not fire for today, which has not finished', () => {
    const days = [summary(0), summary(1), summary(2, { final: false })];
    expect(arrivals(story(days)).filter((a) => a.visitor === 'cat')).toEqual([]);
  });

  it('brings the friend on the third glowing day in a row, not before', () => {
    // Two rough days to start: the last week is glowing again from day 7.
    const friendIn = (n: number) =>
      arrivals(story(Array.from({ length: n }, (_, i) => summary(i, i < 2 ? slip : {})))).filter(
        (a) => a.visitor === 'friend',
      );
    expect(friendIn(9)).toEqual([]);
    expect(friendIn(10)).toEqual([{ day: dayOf(9), visitor: 'friend' }]);
  });

  it('pauses the glowing run on a day off instead of counting it', () => {
    const days = [0, 1, 2, 3].map((i) => summary(i, i === 2 ? { vacation: true } : {}));
    const friend = arrivals(story(days)).filter((a) => a.visitor === 'friend');
    expect(friend).toEqual([{ day: dayOf(3), visitor: 'friend' }]);
  });

  it('brings the bird on the day the wish comes true', () => {
    const events = story(Array.from({ length: 7 }, (_, i) => summary(i)));
    const wish = events.find((e) => e.kind === 'wish');
    expect(wish).toBeDefined();
    expect(arrivals(events).filter((a) => a.visitor === 'bird')).toEqual([
      { day: wish!.day, visitor: 'bird' },
    ]);
  });

  it('keeps each id unique across visitors', () => {
    const events = story(Array.from({ length: 14 }, (_, i) => summary(i)));
    const ids = events.filter((e) => e.kind === 'visitor').map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(3);
  });
});

describe('goal touches', () => {
  const reached = (goal: GoalId, milestone: number): LifeEvent => ({
    id: `goal:${goal}:${milestone}`,
    day: SUMMER,
    kind: 'goal',
    goal,
    milestone,
  });

  it('give a goal its keepsake only once it has a milestone', () => {
    const picked = ['focus-work', 'sleep-better'] as const;
    expect(goalTouches([], picked)).toEqual([]);
    expect(goalTouches([reached('sleep-better', 1)], picked)).toEqual([
      { goal: 'sleep-better', level: 1 },
    ]);
  });

  it.each([
    [1, [1]],
    [2, [1, 2]],
    [3, [1, 2, 4]],
  ])('are at level %i after milestones %j', (level, milestones) => {
    const events = milestones.map((m) => reached('focus-work', m));
    expect(goalTouches(events, ['focus-work'])).toEqual([{ goal: 'focus-work', level }]);
  });

  it('put the picked goals first, in the order picked, then an earlier goal', () => {
    const events = [
      reached('scroll-less', 1),
      reached('be-present', 1),
      reached('focus-work', 1),
      reached('scroll-less', 2),
    ];
    expect(goalTouches(events, ['focus-work', 'be-present'])).toEqual([
      { goal: 'focus-work', level: 1 },
      { goal: 'be-present', level: 1 },
      { goal: 'scroll-less', level: 2 },
    ]);
  });

  it('hold at most three, dropping earlier goals before picked ones', () => {
    const events = (['scroll-less', 'more-hobby', 'be-present', 'focus-work'] as const).map((g) =>
      reached(g, 1),
    );
    expect(goalTouches(events, ['focus-work', 'be-present']).map((t) => t.goal)).toEqual([
      'focus-work',
      'be-present',
      'scroll-less',
    ]);
  });

  it('reach the room from a kept week in the story, and not a day sooner', () => {
    const touchesAfter = (n: number) => {
      const days = Array.from({ length: n }, (_, i) => summary(i));
      const events = story(days, ['sleep-better']);
      return roomLife(calm, 'intern', {}, SUMMER, goalTouches(events, ['sleep-better'])).touches;
    };
    // Sleep better asks for 5 kept nights a week.
    expect(touchesAfter(4)).toEqual([]);
    expect(touchesAfter(5)).toEqual([{ goal: 'sleep-better', level: 1 }]);
  });
});
