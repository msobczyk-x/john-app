import { blockHours, type LifeBlock } from './schedule';
import { byWeek, scaledWeekTarget, weekStart } from './weeks';
import { countedDay, type DaySummary, limitKept } from '../gamification/summary';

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

/** A weekly target the user set, for the weeks starting at `from` onward. */
export type TargetChange = { target: number; from: number };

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
  from: number,
): GoalTargets {
  const kept = (targets[goal] ?? []).filter((c) => c.from < from);
  return { ...targets, [goal]: [...kept, { target, from }] };
}

export type GoalContext = {
  plan: LifeBlock[];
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

/** A finished, ordinary day on which the plan allowed the goal and it held. */
export function keptOn(goal: GoalId, d: DaySummary, ctx: GoalContext): boolean {
  return countedDay(d) && possibleOn(goal, ctx.plan, d.start) && GOALS[goal].kept(d, ctx);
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

/**
 * The target for the week starting `week`: the user's latest change by then,
 * else the default, within 1…the days the goal can be kept.
 */
function clampTarget(goal: GoalId, targets: GoalTargets, week: number, possible: number): number {
  const set = targets[goal]?.findLast((c) => c.from <= week)?.target;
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
  /** This week's target; settling-in and days off shrink it. */
  target: number;
  /** The day (YYYY-MM-DD) the kept days first reached the target, or null. */
  metOn: string | null;
};

/**
 * Each week a goal was tracked in, oldest first. A week is left out while
 * John is still settling in, or when every day the goal allows was off.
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
    const skipped = new Set(days.filter((d) => d.baseline || d.vacation).map((d) => d.start));
    const possible = possibleDays(goal, ctx.plan, start);
    const left = possible.filter((t) => !skipped.has(t)).length;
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
export type GoalPause = 'settling' | 'days-off' | 'no-time';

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
  plan: LifeBlock[],
  thisWeek: number,
): GoalPause {
  if (possibleDays(goal, plan, thisWeek).length === 0) return 'no-time';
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
    paused: week ? null : pauseReason(goal, summaries, ctx.plan, thisWeek),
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
