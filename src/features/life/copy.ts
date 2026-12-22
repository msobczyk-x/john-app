import { raiseFor, rankById, type RankId } from '@/domain/life/career';
import type { CheckInAnswer } from '@/domain/life/check-in';
import { FINAL_MILESTONE, GOALS, type GoalId } from '@/domain/life/goals';
import type { Mood } from '@/domain/life/happiness';
import { HOBBY_LEVELS } from '@/domain/life/mastery';
import { type GoalTouch, type VisitorId, VISITORS } from '@/domain/life/room';
import { BLOCK_LABEL, type Hobby, type JohnActivity, type LifeBlock } from '@/domain/life/schedule';
import { formatClock } from '@/domain/life/shield';

export const STATUS: Record<JohnActivity, string> = {
  coffee: 'John is having his morning coffee',
  working: 'John is working',
  reading: 'John is reading',
  guitar: 'John is playing guitar',
  training: 'John is working out',
  painting: 'John is painting',
  gardening: 'John is gardening',
  sleeping: 'John is asleep',
  idle: 'John is taking it easy',
  vacation: 'John is on vacation',
};

const VISITOR_WHERE: Record<VisitorId, string> = {
  cat: 'is on the windowsill',
  friend: 'is visiting',
  bird: 'is at the window',
};

/** "John is working in his apartment. A cat is on the windowsill." */
export function roomLabel(
  activity: JohnActivity,
  visitors: readonly VisitorId[],
  tree = false,
  touches: readonly GoalTouch[] = [],
): string {
  const lines = VISITORS.filter((v) => visitors.includes(v.id)).map(
    (v) => `${v.name} ${VISITOR_WHERE[v.id]}.`,
  );
  const extras = tree ? ['A Christmas tree stands in the corner.'] : [];
  if (touches.length > 0) {
    const names = touches.map((t) => GOALS[t.goal].title);
    extras.push(`A little shelf keeps mementos of our goals: ${listJoin(names)}.`);
  }
  return [`${STATUS[activity]} in his apartment.`, ...lines, ...extras].join(' ');
}

/** "Work · until 17:00"; at work with a `rank` given, the rank stands in: "Junior · until 17:00". */
export function blockLine(block: LifeBlock | null, rank?: string): string {
  if (!block) return 'Free time';
  const label = block.kind === 'work' && rank ? rank : BLOCK_LABEL[block.kind];
  return `${label} · until ${formatClock(block.end)}`;
}

export function formatCoins(n: number): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export function formatMinutes(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export const MOOD_LABEL: Record<Mood, string> = {
  content: 'Content',
  happy: 'Happy',
  glowing: 'Glowing',
};

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** A story day (YYYY-MM-DD) as "Monday, Nov 2". */
export function formatStoryDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export const HOBBY_LABEL: Record<Hobby, string> = {
  reading: 'Reading',
  guitar: 'Guitar',
  training: 'Training',
  painting: 'Painting',
  gardening: 'Gardening',
};

const article = (word: string) => (/^[AEIOU]/i.test(word) ? 'an' : 'a');

/** "Promoted to Junior!" and "+5% pay". */
export function promotionCopy(rank: RankId): { title: string; raise: string } {
  return {
    title: `Promoted to ${rankById(rank).title}!`,
    raise: `+${Math.round(raiseFor(rank) * 100)}% pay`,
  };
}

/** "Guitar: now a Hobbyist". */
export function masteryCopy(hobby: Hobby, level: number): string {
  const title = HOBBY_LEVELS.find((l) => l.level === level)?.title ?? '';
  return `${HOBBY_LABEL[hobby]}: now ${article(title)} ${title}`;
}

/** What a kept day of each goal is called, e.g. "3 of 5 nights". */
export const GOAL_DAYS: Record<GoalId, [one: string, many: string]> = {
  'scroll-less': ['day', 'days'],
  'sleep-better': ['night', 'nights'],
  'focus-work': ['workday', 'workdays'],
  'more-hobby': ['evening', 'evenings'],
  'be-present': ['good day', 'good days'],
};

/** John's question in the weekly check-in, after a week that met its target or not. */
export function checkInQuestion(met: boolean): string {
  return met
    ? 'We made it! How do we go on?'
    : "Not every week works out, and that's fine. How do we go on?";
}

type CheckInChange = Exclude<CheckInAnswer, { choice: 'swap' }>;

/** A choice on its button, e.g. "A bit harder: 6 nights a week". */
export function checkInChoice(goal: GoalId, offer: CheckInChange): string {
  if (offer.choice === 'keep') return 'Keep it as it is';
  const lead = offer.choice === 'harder' ? 'A bit harder' : 'Ease off';
  return `${lead}: ${plural(offer.target, ...GOAL_DAYS[goal])} a week`;
}

/** What John says to an answer, and from when it counts if that is after `today` (YYYY-MM-DD). */
export function checkInReply(goal: GoalId, answer: CheckInAnswer, today: string): string {
  if (answer.choice === 'keep') return 'Good. We keep going just like this.';
  if (answer.choice === 'swap')
    return `Something new, then. Our goal is now "${GOALS[answer.to].title}".`;
  const aim = `${plural(answer.target, ...GOAL_DAYS[goal])} a week`;
  const line = answer.choice === 'harder' ? `${aim}. I'm up for it.` : `${aim}. That suits me too.`;
  return answer.starts > today ? `${line} We start on Monday.` : line;
}

/** A goal milestone as one line, e.g. "Sleep better: two kept weeks". */
export function goalMilestoneCopy(goal: GoalId, milestone: number): string {
  const weeks = milestone === 1 ? 'first kept week' : `${countWord(milestone)} kept weeks`;
  const done = milestone === FINAL_MILESTONE ? ' · journey complete' : '';
  return `${GOALS[goal].title}: ${weeks}${done}`;
}

const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];

/** Small counts as words ("three"); larger ones stay digits. */
export function countWord(n: number): string {
  return COUNT_WORDS[n] ?? String(n);
}

/** "a", "a and b", "a, b and c". */
export function listJoin(items: readonly string[]): string {
  return items.length < 2
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}
