import { blockHours, type LifeBlock } from './schedule';
import { byWeek, scaledWeekTarget, weekStart } from './weeks';
import { countedDay, type DaySummary, limitKept } from '../gamification/summary';
import { dayKey } from '../time';

/** What the user and John want more of together. Each is counted in kept days. */
export const GOAL_IDS = [
  'scroll-less',
  'sleep-better',
  'focus-work',
  'more-hobby',
  'be-present',
] as const;
export type GoalId = (typeof GOAL_IDS)[number];

export const MAX_GOALS = 3;
/** Kept weeks (not necessarily in a row) at which the journey reaches a milestone. */
export const MILESTONES: readonly number[] = [1, 2, 4];
/** The last milestone: the end of the journey. */
export const FINAL_MILESTONE = MILESTONES[MILESTONES.length - 1];

/** A weekly target the user set, from the week whose Monday is `from` (local YYYY-MM-DD) onward. */
export type TargetChange = { target: number; from: string };

/**
 * User-tuned weekly targets, oldest change first. A change only reaches
 * forward, so weeks already kept and the milestones they earned stay put. A
 * goal without a change uses its default.
 */
export type GoalTargets = Partial<Record<GoalId, TargetChange[]>>;

/** `targets` with `target` applying to `goal` from the week starting `from`. */
export function withTarget(
  targets: GoalTargets,
  goal: GoalId,
  target: number,
  from: string,
): GoalTargets {
  const kept = (targets[goal] ?? []).filter((c) => c.from < from);
  return { ...targets, [goal]: [...kept, { target, from }] };
}

/** Local days a goal was picked, `until` excluded. A null `from` is the start of history. */
export type GoalSpan = { from: string | null; until: string | null };

/**
 * When each goal was picked, oldest span first. A goal without spans was
 * picked in onboarding and never swapped, so all its days count.
 */
export type GoalSpans = Partial<Record<GoalId, GoalSpan[]>>;

/** `spans` with `from` dropped and `to` picked on `day` (YYYY-MM-DD). */
export function swapSpans(spans: GoalSpans, from: GoalId, to: GoalId, day: string): GoalSpans {
  const { [from]: dropped = [{ from: null, until: null }], [to]: earlier = [], ...rest } = spans;
  const closed = dropped
    .map((s) => ({ from: s.from, until: s.until ?? day }))
    .filter((s) => s.from === null || s.from < s.until);
  const last = earlier.at(-1);
  // Dropped earlier the same day: carry the span on instead of starting another.
  const picked =
    last && last.until !== null && last.until >= day
      ? [...earlier.slice(0, -1), { from: last.from, until: null }]
      : [...earlier, { from: day, until: null }];
  return { ...rest, ...(closed.length > 0 && { [from]: closed }), [to]: picked };
}

export type GoalContext = {
  plan: LifeBlock[];
  spans?: GoalSpans;
  /** Personal goal for daily distractive minutes, if set. */
  goalMinutes: number | null;
};

type GoalRule = {
  title: string;
  /** How picking the goal tunes the starting day, if at all. */
  tuneDay?: (day: LifeBlock[]) => LifeBlock[];
  /** Kept days a full week asks for by default. */
  target: number;
  /** The goal can only be kept on days the plan has this block. */
  block?: 'work' | 'hobby' | 'sleep';
  kept: (d: DaySummary, ctx: GoalContext) => boolean;
};

const calm = (d: DaySummary, kind: 'work' | 'sleep') => (d.unlocksByBlock[kind] ?? 0) === 0;

export const GOALS: Record<GoalId, GoalRule> = {
  'scroll-less': {
    title: 'Scroll less',
    target: 5,
    kept: (d, ctx) => limitKept(d) && (ctx.goalMinutes === null || d.totalUsed <= ctx.goalMinutes),
  },
  'sleep-better': {
    title: 'Sleep better',
    target: 5,
    block: 'sleep',
    kept: (d) => calm(d, 'sleep'),
  },
  'focus-work': {
    title: 'Focus at work',
    target: 4,
    block: 'work',
    kept: (d) => calm(d, 'work'),
    // Focus first: keep the morning free of feeds too.
    tuneDay: (day) =>
      day.map((b) => (b.kind === 'morning' ? { ...b, blocksDistractions: true } : b)),
  },
  'more-hobby': { title: 'More hobby time', target: 4, block: 'hobby', kept: limitKept },
  'be-present': { title: 'Be present', target: 3, kept: (d) => d.success },
};

/** The day onboarding starts from, tuned by the goals picked. */
export function startingDay(day: LifeBlock[], goals: readonly GoalId[]): LifeBlock[] {
  return goals.reduce((plan, g) => GOALS[g].tuneDay?.(plan) ?? plan, day);
}

/** Whether the plan lets the goal be kept on the day starting at `dayStart`. */
function possibleOn(goal: GoalId, plan: LifeBlock[], dayStart: number): boolean {
  const block = GOALS[goal].block;
  return !block || blockHours(plan, block, dayStart) > 0;
}

/** Whether the goal was picked on some day from the one starting `first` to `last`. */
function pickedWithin(goal: GoalId, first: number, last: number, { spans }: GoalContext): boolean {
  const own = spans?.[goal];
  const began = (s: GoalSpan) => s.from === null || s.from <= dayKey(last);
  return !own || own.some((s) => began(s) && (s.until === null || s.until > dayKey(first)));
}

export function pickedOn(goal: GoalId, dayStart: number, ctx: GoalContext): boolean {
  return pickedWithin(goal, dayStart, dayStart, ctx);
}

/** A finished, ordinary day on which the goal was picked, the plan allowed it and it held. */
export function keptOn(goal: GoalId, d: DaySummary, ctx: GoalContext): boolean {
  return (
    pickedOn(goal, d.start, ctx) &&
    countedDay(d) &&
    possibleOn(goal, ctx.plan, d.start) &&
    GOALS[goal].kept(d, ctx)
  );
}

/** A finished, ordinary day on which the plan allowed the goal and it did not hold. */
export function missedOn(goal: GoalId, d: DaySummary, ctx: GoalContext): boolean {
  return countedDay(d) && possibleOn(goal, ctx.plan, d.start) && !GOALS[goal].kept(d, ctx);
}

/** Local midnight of each day in the week starting `weekStartTs` the goal can be kept on. */
function possibleDays(goal: GoalId, plan: LifeBlock[], weekStartTs: number): number[] {
  const days: number[] = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStartTs);
    day.setDate(day.getDate() + i);
    if (possibleOn(goal, plan, day.getTime())) days.push(day.getTime());
  }
  return days;
}

/** Whether John's day has any time for the goal, e.g. a hobby block for more hobby time. */
export function hasTimeFor(goal: GoalId, plan: LifeBlock[], weekStartTs: number): boolean {
  return possibleDays(goal, plan, weekStartTs).length > 0;
}

/**
 * The `possible` days from the first one the goal was picked on that week. Days
 * after it was dropped stay in, so dropping a goal never lowers its target.
 */
function daysSincePick(goal: GoalId, possible: number[], week: number, ctx: GoalContext) {
  return possible.filter((t) => pickedWithin(goal, week, t, ctx));
}

/**
 * The target for the week starting `week`: the user's latest change by then,
 * else the default, within 1…the days the goal can be kept.
 */
function clampTarget(goal: GoalId, targets: GoalTargets, week: number, possible: number): number {
  const monday = dayKey(week);
  const set = targets[goal]?.findLast((c) => c.from <= monday)?.target;
  return Math.min(Math.max(1, possible), Math.max(1, set ?? GOALS[goal].target));
}

/** The full-week target for a goal in the week starting `weekStartTs`. */
export function fullTarget(
  goal: GoalId,
  targets: GoalTargets,
  plan: LifeBlock[],
  weekStartTs: number,
): number {
  return clampTarget(goal, targets, weekStartTs, possibleDays(goal, plan, weekStartTs).length);
}

export type GoalWeek = {
  weekStart: number;
  kept: number;
  /** This week's target; settling-in, days off and days before the pick shrink it. */
  target: number;
  /** The day (YYYY-MM-DD) the kept days first reached the target, or null. */
  metOn: string | null;
};

/**
 * Each week a goal was tracked in, oldest first. A week is left out while
 * John is still settling in, or when no day the goal allows is left to count.
 */
export function goalWeeks(
  goal: GoalId,
  summaries: DaySummary[],
  ctx: GoalContext,
  targets: GoalTargets = {},
): GoalWeek[] {
  const weeks: GoalWeek[] = [];
  for (const [start, days] of byWeek(summaries)) {
    if (!days.some((d) => !d.baseline)) continue;
    // A day off counts while the goal is picked, and on the day it is dropped:
    // else the swap could undo a week that day off had met.
    const off = (d: DaySummary) => d.vacation && pickedWithin(goal, d.start - 1, d.start, ctx);
    const skipped = new Set(days.filter((d) => d.baseline || off(d)).map((d) => d.start));
    const possible = possibleDays(goal, ctx.plan, start);
    const left = daysSincePick(goal, possible, start, ctx).filter((t) => !skipped.has(t)).length;
    if (left === 0) continue;
    const target = scaledWeekTarget(
      clampTarget(goal, targets, start, possible.length),
      possible.length,
      left,
    );
    const keptDays = days.filter((d) => keptOn(goal, d, ctx));
    weeks.push({
      weekStart: start,
      kept: keptDays.length,
      target,
      metOn: keptDays[target - 1]?.day ?? null,
    });
  }
  return weeks;
}

/** Why a goal has no week to count right now. */
export type GoalPause = 'settling' | 'days-off' | 'no-time' | 'picked-late';

export type GoalProgress = {
  goal: GoalId;
  /** This week, or null when `paused` says why there is nothing to count. */
  week: GoalWeek | null;
  /** Set only when `week` is null. */
  paused: GoalPause | null;
  /** Weeks met so far, this one included once it is met. */
  keptWeeks: number;
  /** Milestones reached, e.g. [1, 2]. */
  milestones: number[];
  /** The next milestone, or null once all are reached. */
  next: number | null;
};

function pauseReason(
  goal: GoalId,
  summaries: DaySummary[],
  ctx: GoalContext,
  thisWeek: number,
): GoalPause {
  const possible = possibleDays(goal, ctx.plan, thisWeek);
  if (possible.length === 0) return 'no-time';
  if (daysSincePick(goal, possible, thisWeek, ctx).length === 0) return 'picked-late';
  const away = summaries.some((d) => weekStart(d.start) === thisWeek && d.vacation && !d.baseline);
  return away ? 'days-off' : 'settling';
}

export function goalProgress(
  goal: GoalId,
  summaries: DaySummary[],
  ctx: GoalContext,
  now: number,
  targets: GoalTargets = {},
): GoalProgress {
  const weeks = goalWeeks(goal, summaries, ctx, targets);
  const keptWeeks = weeks.filter((w) => w.metOn).length;
  const thisWeek = weekStart(now);
  const week = weeks.find((w) => w.weekStart === thisWeek) ?? null;
  return {
    goal,
    week,
    paused: week ? null : pauseReason(goal, summaries, ctx, thisWeek),
    keptWeeks,
    milestones: MILESTONES.filter((m) => keptWeeks >= m),
    next: MILESTONES.find((m) => keptWeeks < m) ?? null,
  };
}

/** The day each milestone was reached: the day its kept week met the target. */
export function milestoneDays(
  goal: GoalId,
  summaries: DaySummary[],
  ctx: GoalContext,
  targets: GoalTargets = {},
): { milestone: number; day: string }[] {
  return goalWeeks(goal, summaries, ctx, targets)
    .flatMap((w) => (w.metOn ? [w.metOn] : []))
    .flatMap((day, i) => (MILESTONES.includes(i + 1) ? [{ milestone: i + 1, day }] : []));
}
