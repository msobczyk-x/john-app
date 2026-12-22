import {
  fullTarget,
  GOAL_IDS,
  type GoalContext,
  type GoalId,
  type GoalTargets,
  goalWeeks,
  hasTimeFor,
  withTarget,
} from './goals';
import { weekStart } from './weeks';
import { weeklyReflection } from '../gamification/reflection';
import type { DaySummary } from '../gamification/summary';
import { DAY_MS, dayKey } from '../time';

/**
 * A choice in the weekly check-in, both as offered and as stored. `week` is the
 * Monday of the reviewed week, `starts` the first day the change applies (a
 * Monday for a target, today for a swap). All local YYYY-MM-DD.
 */
export type CheckInAnswer = { week: string } & (
  | { choice: 'keep' }
  | { choice: 'harder' | 'easier'; target: number; starts: string }
  | { choice: 'swap'; to: GoalId; starts: string }
);

/** Each goal's latest answer. */
export type GoalCheckIns = Partial<Record<GoalId, CheckInAnswer>>;

/** How a goal did in the last finished week, and what the user can do about it. */
export type GoalReview = {
  goal: GoalId;
  kept: number;
  /** The reviewed week's target, already shrunk by settling-in and days off. */
  target: number;
  /** The week asked for less than the goal's usual target. */
  short: boolean;
  answer: CheckInAnswer | null;
  /** Empty once answered. Has one swap per goal that could take this one's place. */
  offers: CheckInAnswer[];
};

export type CheckInInput = {
  goals: readonly GoalId[];
  summaries: DaySummary[];
  ctx: GoalContext;
  targets: GoalTargets;
  checkIns: GoalCheckIns;
  now: number;
};

/** One day more or less than this week's full target, unless the plan or the minimum forbids it. */
function targetOffer(
  goal: GoalId,
  week: string,
  choice: 'harder' | 'easier',
  { summaries, ctx, targets, now }: CheckInInput,
): CheckInAnswer[] {
  const thisWeek = weekStart(now);
  const target = fullTarget(goal, targets, ctx.plan, thisWeek) + (choice === 'harder' ? 1 : -1);
  const changed = withTarget(targets, goal, target, dayKey(thisWeek));
  if (fullTarget(goal, changed, ctx.plan, thisWeek) !== target) return [];
  // A week met under either target has a day the story already told: leave it be.
  const met = [targets, changed].some((t) =>
    goalWeeks(goal, summaries, ctx, t).some((w) => w.weekStart === thisWeek && w.metOn),
  );
  // Eight days on is in next week even when the clocks change.
  const starts = dayKey(met ? weekStart(thisWeek + 8 * DAY_MS) : thisWeek);
  return [{ week, choice, target, starts }];
}

/**
 * The goals to review for the last finished week: those picked now or swapped
 * away in this check-in, if tracked that week. A goal this check-in swapped in
 * waits a week. Listed in `GOAL_IDS` order, so a swap does not move the cards.
 */
export function goalReviews(input: CheckInInput): GoalReview[] {
  const { goals, summaries, ctx, targets, checkIns, now } = input;
  const reviewed = weeklyReflection(summaries, null, now);
  if (!reviewed || reviewed.partial) return [];
  const start = reviewed.weekStart;
  const week = dayKey(start);
  const answerFor = (goal: GoalId) => {
    const latest = checkIns[goal];
    // A later week is possible after travelling west across midnight.
    return latest && latest.week >= week ? latest : null;
  };
  const swappedIn = GOAL_IDS.map(answerFor).map((a) => a?.choice === 'swap' && a.to);
  // A goal swapped away in this check-in can't come straight back, and one
  // without time in John's day could never be kept, reviewed or swapped out.
  const swaps = GOAL_IDS.filter(
    (g) => !goals.includes(g) && !answerFor(g) && hasTimeFor(g, ctx.plan, weekStart(now)),
  ).map((to) => ({ week, choice: 'swap', to, starts: dayKey(now) }) as const);
  return GOAL_IDS.flatMap((goal) => {
    const answer = answerFor(goal);
    if (goals.includes(goal) ? swappedIn.includes(goal) : answer?.choice !== 'swap') return [];
    const tracked = goalWeeks(goal, summaries, ctx, targets).find((w) => w.weekStart === start);
    if (!tracked) return [];
    const offers: CheckInAnswer[] = [
      { week, choice: 'keep' },
      ...targetOffer(goal, week, 'harder', input),
      ...targetOffer(goal, week, 'easier', input),
      ...swaps,
    ];
    const { kept, target } = tracked;
    const short = target < fullTarget(goal, targets, ctx.plan, start);
    return [{ goal, kept, target, short, answer, offers: answer ? [] : offers }];
  });
}
