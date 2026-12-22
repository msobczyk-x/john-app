import type { DaySummary } from '../../gamification/summary';
import {
  type GoalContext,
  type GoalId,
  type GoalTargets,
  GOAL_IDS,
  goalWeeks,
  keptOn,
  milestoneDays,
  missedOn,
  pickedOn,
} from '../goals';
import type { JohnActivity } from '../schedule';
import type { MomentKind } from './moments';
import type { LifeContext, LifeEvent, LifeRule } from './types';

/** Kept days in a row that earn John a line. */
export const GOAL_RUN = 3;

type Trigger = 'run' | 'met';

/** The goal line a day earned: which goal, and why. */
export type GoalLine = { goal: GoalId; trigger: Trigger };

type GoalVoice = { activity: JohnActivity } & Record<Trigger, readonly string[]>;

/**
 * What John says about each goal, in his own words: `run` on the day a goal
 * reaches `GOAL_RUN` kept days in a row, `met` on the day it meets the week's
 * target.
 */
export const GOAL_VOICE: Record<GoalId, GoalVoice> = {
  'scroll-less': {
    activity: 'idle',
    run: [
      'Three days without falling into the feed. My thumb is grateful.',
      'Third day the phone stayed in the drawer. I read the cereal box instead.',
      'Three days in a row and I barely missed the feed. Who knew.',
      'Third day of not scrolling at breakfast. The coffee tastes better.',
    ],
    met: [
      'Kept the scrolling down all week. It felt like the days got longer.',
      'A whole week of looking up more than down.',
      'A week of less scrolling. I finally noticed the new bakery downstairs.',
      'Kept the phone in my pocket most of the week. My neck says thanks.',
    ],
  },
  'sleep-better': {
    activity: 'sleeping',
    run: [
      'Three calm nights in a row. I feel rested.',
      'Third night of real sleep. Woke up before the alarm.',
      'Three nights without the phone in bed. I dreamt about the sea.',
      'Third good night in a row. I made pancakes, because I could.',
    ],
    met: [
      'A week of proper nights. Even my plant looks better rested.',
      'Slept well most of the week. Mornings feel easy now.',
      'Good sleep all week. I remembered where I put my keys, every day.',
      'A week of early nights. The bags under my eyes moved out.',
    ],
  },
  'focus-work': {
    activity: 'working',
    run: [
      'Three focused workdays in a row. My to-do list is scared of me.',
      "Third quiet workday. Finished things I'd been avoiding.",
      'Three workdays with no distractions. I had time to tidy my desk.',
      'Third day in the zone at work. Lunch felt earned.',
    ],
    met: [
      "Kept my focus at work all week. I'm getting somewhere.",
      'A whole week of real work. Someone noticed.',
      'Focused all week. My boss asked what my secret is.',
      'A week of deep work. I left on time every day.',
    ],
  },
  'more-hobby': {
    activity: 'idle',
    run: [
      "Three evenings in a row on my hobby. I'm actually getting better.",
      'Third evening in a row with something in my hands besides a phone.',
      'Three evenings of my hobby in a row. My fingers know the way now.',
      'Third hobby evening running. I lost track of time, the good way.',
    ],
    met: [
      'Most evenings this week went to my hobby. That book is nearly done.',
      "A week of hobby evenings. I'd forgotten how good this feels.",
      'My hobby got most of my evenings this week. I made something I like.',
      'A week of hobby time. I showed my work to the neighbour.',
    ],
  },
  'be-present': {
    activity: 'idle',
    run: [
      'Three good days in a row. I noticed the sky today.',
      'Third day in a row of being here, not in the phone.',
      'Three good days running. I laughed at a joke in real time.',
      'Third day of looking people in the eye. It is nice.',
    ],
    met: [
      'Kept present all week. Called a friend just to talk.',
      'A week of good days. People feel closer.',
      'A good week. I listened more than I talked.',
      'Present all week. I remember every dinner.',
    ],
  },
};

/** One moment kind per goal and trigger; a met line comes before a run line. */
export const GOAL_MOMENTS: readonly MomentKind[] = GOAL_IDS.flatMap((goal) =>
  (['met', 'run'] as const).map((trigger) => ({
    key: `goal:${goal}:${trigger}`,
    activity: GOAL_VOICE[goal].activity,
    when: (f) => !f.vacation && f.goal?.goal === goal && f.goal.trigger === trigger,
    lines: GOAL_VOICE[goal][trigger],
  })),
);

function goalContext(ctx: LifeContext): GoalContext {
  return { plan: ctx.day, goalMinutes: ctx.goals?.minutes ?? null, spans: ctx.goals?.spans };
}

/** Every goal the user ever picked: those picked now first, then earlier ones. */
function everPicked({ goals }: LifeContext): GoalId[] {
  if (!goals) return [];
  return [...goals.ids, ...GOAL_IDS.filter((g) => goals.spans[g] && !goals.ids.includes(g))];
}

/**
 * The days a goal earned a line, and why; `met` wins over `run`. Only a day
 * the goal could have been kept and was not, or on which it was not picked,
 * breaks a run: days off and days without the goal's block (a weekend, for
 * work) leave it standing.
 */
function triggers(goal: GoalId, summaries: DaySummary[], g: GoalContext, targets?: GoalTargets) {
  const byDay = new Map<string, Trigger>();
  let run = 0;
  for (const d of summaries) {
    if (keptOn(goal, d, g)) {
      run += 1;
      if (run === GOAL_RUN) byDay.set(d.day, 'run');
    } else if (d.baseline || !pickedOn(goal, d.start, g) || missedOn(goal, d, g)) {
      run = 0;
    }
  }
  for (const w of goalWeeks(goal, summaries, g, targets)) {
    if (w.metOn) byDay.set(w.metOn, 'met');
  }
  return byDay;
}

/** Each day's goal line, for the first goal (in `everPicked` order) that earned one. */
export function goalLines(ctx: LifeContext): Map<string, GoalLine> {
  const g = goalContext(ctx);
  const lines = new Map<string, GoalLine>();
  for (const goal of everPicked(ctx)) {
    for (const [day, trigger] of triggers(goal, ctx.summaries, g, ctx.goals?.targets)) {
      if (!lines.has(day)) lines.set(day, { goal, trigger });
    }
  }
  return lines;
}

/** A milestone event for each kept-week milestone of the goals the user ever picked. */
export const goalsRule: LifeRule = (ctx) => {
  const g = goalContext(ctx);
  return everPicked(ctx).flatMap((goal) =>
    milestoneDays(goal, ctx.summaries, g, ctx.goals?.targets).map(
      ({ milestone, day }): LifeEvent => ({
        id: `goal:${goal}:${milestone}`,
        day,
        kind: 'goal',
        goal,
        milestone,
      }),
    ),
  );
};
