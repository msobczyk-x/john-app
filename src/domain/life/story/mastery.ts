import { HOBBY_LEVELS, practiceHours } from '../mastery';
import type { Hobby } from '../schedule';
import type { LifeEvent, LifeRule } from './types';

/** Each hobby level fires once, on the finished day its practice hours reach it. Level 1 is where he starts. */
export const masteryRule: LifeRule = ({ summaries, day, startedAt }) => {
  const events: LifeEvent[] = [];
  const total = new Map<Hobby, number>();
  for (const s of summaries) {
    for (const [hobby, h] of Object.entries(practiceHours(s, day, startedAt)) as [
      Hobby,
      number,
    ][]) {
      const before = total.get(hobby) ?? 0;
      const after = before + h;
      total.set(hobby, after);
      for (const l of HOBBY_LEVELS) {
        if (l.hours <= before || l.hours > after) continue;
        events.push({
          id: `mastery:${s.day}:${hobby}:${l.level}`,
          day: s.day,
          kind: 'mastery',
          hobby,
          level: l.level,
        });
      }
    }
  }
  return events;
};
