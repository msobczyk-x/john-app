import { seasonOf, treeUp } from './calendar';
import { RANKS, type RankId } from './career';
import { HOBBY_LEVELS } from './mastery';
import { deskTier, type RoomLife, type VisitorId, VISITORS } from './room';
import { HOBBIES, type Hobby, type JohnActivity } from './schedule';
import type { LifeEvent, StoryDay } from './story/types';

export type AlbumSubject =
  | { kind: 'visitor'; visitor: VisitorId }
  | { kind: 'promotion'; rank: RankId }
  | { kind: 'mastery'; hobby: Hobby; level: number };

/** One page of John's album: taken on `day`, or still locked (`null`). */
export type AlbumPhoto = AlbumSubject & { id: string; day: StoryDay | null };

const subjectId = (s: AlbumSubject): string =>
  s.kind === 'visitor'
    ? `visitor:${s.visitor}`
    : s.kind === 'promotion'
      ? `promotion:${s.rank}`
      : `mastery:${s.hobby}:${s.level}`;

/** Every page the album can hold, in a fixed order: visitors, promotions, then each hobby's levels. */
const PAGES: readonly AlbumSubject[] = [
  ...VISITORS.map((v) => ({ kind: 'visitor' as const, visitor: v.id })),
  ...RANKS.slice(1).map((r) => ({ kind: 'promotion' as const, rank: r.id })),
  ...HOBBIES.flatMap((hobby) =>
    HOBBY_LEVELS.slice(1).map((l) => ({ kind: 'mastery' as const, hobby, level: l.level })),
  ),
];

/** The album, from the life story: each page is dated by the first event that earned it. */
export function album(events: LifeEvent[]): AlbumPhoto[] {
  const taken = new Map<string, StoryDay>();
  for (const e of events) {
    if (e.kind !== 'visitor' && e.kind !== 'promotion' && e.kind !== 'mastery') continue;
    const id = subjectId(e);
    const day = taken.get(id);
    if (!day || e.day < day) taken.set(id, e.day);
  }
  return PAGES.map((s) => {
    const id = subjectId(s);
    return { ...s, id, day: taken.get(id) ?? null };
  });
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
  }
}
