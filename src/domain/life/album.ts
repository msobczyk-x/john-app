import { seasonOf, treeUp } from './calendar';
import { RANKS, type RankId } from './career';
import { GOAL_IDS, type GoalId, MILESTONES } from './goals';
import { HOBBY_LEVELS } from './mastery';
import { deskTier, type RoomLife, touchLevel, type VisitorId, VISITORS } from './room';
import { HOBBIES, type Hobby, type JohnActivity } from './schedule';
import { GOAL_VOICE } from './story/goals';
import type { LifeEvent, StoryDay } from './story/types';

export type AlbumSubject =
  | { kind: 'visitor'; visitor: VisitorId }
  | { kind: 'promotion'; rank: RankId }
  | { kind: 'mastery'; hobby: Hobby; level: number }
  | { kind: 'goal'; goal: GoalId; milestone: number };

/** One page of John's album: taken on `day`, or still locked (`null`). */
export type AlbumPhoto = AlbumSubject & { id: string; day: StoryDay | null };

function subjectId(s: AlbumSubject): string {
  switch (s.kind) {
    case 'visitor':
      return `visitor:${s.visitor}`;
    case 'promotion':
      return `promotion:${s.rank}`;
    case 'mastery':
      return `mastery:${s.hobby}:${s.level}`;
    case 'goal':
      return `goal:${s.goal}:${s.milestone}`;
  }
}

/** The pages every album holds, in a fixed order: visitors, promotions, then each hobby's levels. */
const PAGES: readonly AlbumSubject[] = [
  ...VISITORS.map((v) => ({ kind: 'visitor' as const, visitor: v.id })),
  ...RANKS.slice(1).map((r) => ({ kind: 'promotion' as const, rank: r.id })),
  ...HOBBIES.flatMap((hobby) =>
    HOBBY_LEVELS.slice(1).map((l) => ({ kind: 'mastery' as const, hobby, level: l.level })),
  ),
];

/**
 * The album, from the life story: each page is dated by the first event that
 * earned it. Goals open the album: every milestone of the goals `picked` now,
 * locked until reached, then only the pages earned on goals picked before.
 */
export function album(events: LifeEvent[], picked: readonly GoalId[] = []): AlbumPhoto[] {
  const taken = new Map<string, StoryDay>();
  for (const e of events) {
    if (e.kind === 'moment' || e.kind === 'achievement' || e.kind === 'wish') continue;
    const id = subjectId(e);
    const day = taken.get(id);
    if (!day || e.day < day) taken.set(id, e.day);
  }
  const page = (s: AlbumSubject): AlbumPhoto => {
    const id = subjectId(s);
    return { ...s, id, day: taken.get(id) ?? null };
  };
  const goalPages = (goal: GoalId) =>
    MILESTONES.map((milestone) => page({ kind: 'goal', goal, milestone }));
  const earlier = GOAL_IDS.filter((g) => !picked.includes(g));
  return [
    ...picked.flatMap(goalPages),
    ...earlier.flatMap(goalPages).filter((p) => p.day),
    ...PAGES.map(page),
  ];
}

/** What the photo shows: John's room on that day, doing what earned the page. */
export function photoScene(photo: AlbumPhoto & { day: StoryDay }): {
  activity: JohnActivity;
  life: RoomLife;
} {
  const base: RoomLife = {
    visitors: [],
    desk: 0,
    props: [],
    season: seasonOf(photo.day),
    tree: treeUp(photo.day),
    touches: [],
  };
  switch (photo.kind) {
    case 'visitor':
      return { activity: 'idle', life: { ...base, visitors: [photo.visitor] } };
    case 'promotion':
      return { activity: 'working', life: { ...base, desk: deskTier(photo.rank) } };
    case 'mastery':
      return { activity: photo.hobby, life: { ...base, props: [photo.hobby] } };
    case 'goal':
      return {
        activity: GOAL_VOICE[photo.goal].activity,
        life: {
          ...base,
          touches: [{ goal: photo.goal, level: touchLevel(photo.milestone) }],
        },
      };
  }
}
