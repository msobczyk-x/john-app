import { glowingRunByDay } from '../happiness';
import { type LifeState, type VisitorId, VISITORS } from '../room';
import type { LifeEvent, LifeRule } from './types';
import { currentWish } from './wishes';

/**
 * A visitor's first arrival is an event, on the first finished day its
 * condition held. Being there afterwards is state, so it never fires again.
 */
export const visitorsRule: LifeRule = ({ summaries, streakAfterDay, baseline }) => {
  const events: LifeEvent[] = [];
  const arrived = new Set<VisitorId>();
  const glowing = glowingRunByDay(summaries);
  summaries.forEach((s, i) => {
    if (!s.final || arrived.size === VISITORS.length) return;
    const sofar = summaries.slice(0, i + 1);
    const state: LifeState = {
      streak: streakAfterDay[s.day] ?? 0,
      glowingDays: glowing[s.day] ?? 0,
      wishDone: currentWish(sofar, baseline, s.start)?.done ?? false,
    };
    for (const v of VISITORS) {
      if (arrived.has(v.id) || !v.when(state)) continue;
      arrived.add(v.id);
      events.push({ id: `visitor:${s.day}:${v.id}`, day: s.day, kind: 'visitor', visitor: v.id });
    }
  });
  return events;
};
