import { calmWorkHours, RANKS } from '../career';
import type { LifeEvent, LifeRule } from './types';

/** A promotion fires on the finished day John's calm work hours reach a rank. Interns are where he starts. */
export const careerRule: LifeRule = ({ summaries, career, day, startedAt }) =>
  summaries.flatMap((s) => {
    if (!s.final) return [];
    const before = career[s.day]?.hours ?? 0;
    const after = before + calmWorkHours(s, day, startedAt);
    return RANKS.filter((r) => r.hours > before && r.hours <= after).map((r): LifeEvent => ({
      id: `promotion:${s.day}:${r.id}`,
      day: s.day,
      kind: 'promotion',
      rank: r.id,
    }));
  });
