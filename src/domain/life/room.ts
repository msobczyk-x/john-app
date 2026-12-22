import { seasonOf, treeUp, type Season } from './calendar';
import type { RankId } from './career';
import { type GoalId, MAX_GOALS, MILESTONES } from './goals';
import { HOBBIES, type Hobby } from './schedule';
import type { LifeEvent } from './story/types';

/** What the room reads from John's life: the streak, the glowing run and this week's wish. */
export type LifeState = {
  streak: number;
  /** Finished days in a row John has been glowing. */
  glowingDays: number;
  wishDone: boolean;
};

export type VisitorId = 'cat' | 'friend' | 'bird';

export type Visitor = {
  id: VisitorId;
  /** Starts a sentence, e.g. "A cat is on the windowsill." */
  name: string;
  /** Present while this holds; when it stops, the visitor is simply not there. */
  when: (s: LifeState) => boolean;
  /** Diary line, in John's voice, for the first day the visitor ever came. */
  arrival: string;
};

export const CAT_STREAK = 3;
/** A friend comes once John has glowed this many days running, so the visit feels earned. */
export const FRIEND_GLOWING_DAYS = 3;

export const VISITORS: readonly Visitor[] = [
  {
    id: 'cat',
    name: 'A cat',
    when: (s) => s.streak >= CAT_STREAK,
    arrival: 'A ginger cat has started napping on my windowsill. I think she likes it here.',
  },
  {
    id: 'friend',
    name: 'A friend',
    when: (s) => s.glowingDays >= FRIEND_GLOWING_DAYS,
    arrival: 'An old friend dropped by with snacks. Said I seem really well lately.',
  },
  {
    id: 'bird',
    name: 'A bird',
    when: (s) => s.wishDone,
    arrival: 'A little bluebird came to the window. I left some crumbs out for it.',
  },
];

/** How grand John's desk is: 0 intern/junior, 1 associate/senior, 2 lead/director. */
export type DeskTier = 0 | 1 | 2;

const DESK_TIER: Record<RankId, DeskTier> = {
  intern: 0,
  junior: 0,
  associate: 1,
  senior: 1,
  lead: 2,
  director: 2,
};

export function deskTier(rank: RankId): DeskTier {
  return DESK_TIER[rank];
}

/** Hobby level that earns the hobby a prop in the room ("Regular"). */
export const PROP_LEVEL = 3;

/**
 * A goal's keepsake on John's ledge, once its first milestone is reached.
 * `level` counts the milestones reached (1 to 3): a ribbon comes at the
 * second and a gold outline at the last.
 */
export type GoalTouch = { goal: GoalId; level: number };

/** How far along the journey a milestone is: 1 for the first, 3 for the last. */
export function touchLevel(milestone: number): number {
  return MILESTONES.indexOf(milestone) + 1;
}

/**
 * The keepsakes John has earned, one per goal with a milestone in `events`,
 * whether or not it is still picked. The ledge holds `MAX_GOALS`: the goals
 * picked now come first, in the order picked, then earlier ones.
 */
export function goalTouches(events: LifeEvent[], picked: readonly GoalId[]): GoalTouch[] {
  const levels = new Map<GoalId, number>();
  for (const e of events) {
    if (e.kind === 'goal')
      levels.set(e.goal, Math.max(levels.get(e.goal) ?? 0, touchLevel(e.milestone)));
  }
  const order = [
    ...picked.filter((g) => levels.has(g)),
    ...[...levels.keys()].filter((g) => !picked.includes(g)),
  ];
  return order.slice(0, MAX_GOALS).map((goal) => ({ goal, level: levels.get(goal)! }));
}

/** The cosmetic side of John's life, as the room shows it. Nothing here is ever taken as a penalty. */
export type RoomLife = {
  visitors: VisitorId[];
  desk: DeskTier;
  props: Hobby[];
  /** The season outside the window. */
  season: Season;
  /** A December tree in the corner. */
  tree: boolean;
  touches: GoalTouch[];
};

/** The room on `today` (a local day key). */
export function roomLife(
  state: LifeState,
  rank: RankId,
  mastery: Partial<Record<Hobby, { level: number }>>,
  today: string,
  touches: GoalTouch[] = [],
): RoomLife {
  return {
    visitors: VISITORS.filter((v) => v.when(state)).map((v) => v.id),
    desk: deskTier(rank),
    props: HOBBIES.filter((h) => (mastery[h]?.level ?? 0) >= PROP_LEVEL),
    season: seasonOf(today),
    tree: treeUp(today),
    touches,
  };
}
