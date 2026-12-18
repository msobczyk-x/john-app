import type { DaySummary } from '../../gamification/summary';
import type { DayPay } from '../economy';
import type { JohnActivity, LifeBlock } from '../schedule';
import type { WishId } from './wishes';

/** YYYY-MM-DD of a finished day. */
export type StoryDay = string;

type Base = { id: string; day: StoryDay };

export type LifeEvent =
  | (Base & { kind: 'moment'; activity: JohnActivity; text: string })
  | (Base & { kind: 'achievement'; achievementId: string })
  | (Base & { kind: 'wish'; wish: WishId; lifePoints: number });

export type LifeContext = {
  summaries: DaySummary[];
  pay: DayPay[];
  streakAfterDay: Record<string, number>;
  baseline: number | null;
  /** The current day plan, used for past days too (past plans are not stored). */
  day: LifeBlock[];
};

export type LifeRule = (ctx: LifeContext) => LifeEvent[];
