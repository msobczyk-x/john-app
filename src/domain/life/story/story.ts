import { achievementsRule } from './achievements';
import { careerRule } from './career';
import { goalsRule } from './goals';
import { masteryRule } from './mastery';
import { momentsRule } from './moments';
import type { LifeContext, LifeEvent, LifeRule, StoryDay } from './types';
import { visitorsRule } from './visitors';
import { wishesRule } from './wishes';

/** Every mechanic that adds to John's story, in the order its events show within a day. */
export const RULES: readonly LifeRule[] = [
  momentsRule,
  goalsRule,
  wishesRule,
  careerRule,
  masteryRule,
  visitorsRule,
  achievementsRule,
];

/** Everything that happened to John, oldest day first, derived from history alone. */
export function lifeStory(ctx: LifeContext): LifeEvent[] {
  const tagged = RULES.flatMap((rule, order) => rule(ctx).map((event) => ({ event, order })));
  // Array sort is stable, so events keep the order their rule gave them.
  tagged.sort((a, b) => a.event.day.localeCompare(b.event.day) || a.order - b.order);
  return tagged.map((t) => t.event);
}

export function eventsOn(events: LifeEvent[], day: StoryDay): LifeEvent[] {
  return events.filter((e) => e.day === day);
}

/** Events on days after `seenDay`; all of them when nothing was seen yet. */
export function eventsAfter(events: LifeEvent[], seenDay: StoryDay | null): LifeEvent[] {
  return seenDay === null ? events : events.filter((e) => e.day > seenDay);
}

/** The story grouped by day, newest day first. */
export function storyByDay(events: LifeEvent[]): { day: StoryDay; events: LifeEvent[] }[] {
  const days = [...new Set(events.map((e) => e.day))].reverse();
  return days.map((day) => ({ day, events: eventsOn(events, day) }));
}

/** What the story pays John on top of his days' pay. Only fulfilled wishes pay. */
export function eventRewards(events: LifeEvent[]): { lifePoints: number } {
  return {
    lifePoints: events.reduce((sum, e) => sum + (e.kind === 'wish' ? e.lifePoints : 0), 0),
  };
}
