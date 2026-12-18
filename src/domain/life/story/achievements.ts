import type { LifeEvent, LifeRule } from './types';
import { ACHIEVEMENTS, type ProgressStats } from '../../gamification/achievements';
import { BASELINE_DAYS } from '../../usage/usage';

/** Each achievement fires once, on the first finished day its condition holds. */
export const achievementsRule: LifeRule = ({ summaries, streakAfterDay, baseline }) => {
  const events: LifeEvent[] = [];
  const unlocked = new Set<string>();
  const stats: ProgressStats = {
    // XP levels and weekly challenges are not on the story yet.
    level: 0,
    challengesDone: 0,
    bestStreak: 0,
    goodDays: 0,
    urgesTotal: 0,
    baselineDone: false,
    minutesSaved: 0,
  };
  let baselineDays = 0;

  for (const s of summaries) {
    if (!s.final) continue;
    stats.bestStreak = Math.max(stats.bestStreak, streakAfterDay[s.day] ?? 0);
    if (s.success) stats.goodDays += 1;
    stats.urgesTotal += s.urgesResisted;
    if (s.baseline) baselineDays += 1;
    stats.baselineDone = baselineDays >= BASELINE_DAYS;
    if (baseline !== null && !s.baseline) stats.minutesSaved += Math.max(0, baseline - s.totalUsed);

    for (const a of ACHIEVEMENTS) {
      if (unlocked.has(a.id) || !a.unlocked(stats)) continue;
      unlocked.add(a.id);
      events.push({
        id: `achievement:${s.day}:${a.id}`,
        day: s.day,
        kind: 'achievement',
        achievementId: a.id,
      });
    }
  }
  return events;
};
