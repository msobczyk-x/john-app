import type { DaySummary } from '../../gamification/summary';
import type { CareerByDay, RankId } from '../career';
import type { DayPay } from '../economy';
import type { GoalId, GoalSpans, GoalTargets } from '../goals';
import type { VisitorId } from '../room';
import type { Hobby, JohnActivity, LifeBlock } from '../schedule';
import type { WishId } from './wishes';

/** YYYY-MM-DD of a finished day. */
export type StoryDay = string;

type Base = { id: string; day: StoryDay };

export type LifeEvent =
  | (Base & { kind: 'moment'; key: string; activity: JohnActivity; text: string })
  | (Base & { kind: 'achievement'; achievementId: string })
  | (Base & { kind: 'wish'; wish: WishId; lifePoints: number })
  | (Base & { kind: 'promotion'; rank: RankId })
  | (Base & { kind: 'mastery'; hobby: Hobby; level: number })
  | (Base & { kind: 'visitor'; visitor: VisitorId })
  | (Base & { kind: 'goal'; goal: GoalId; milestone: number });

/** The goals the user picked with John, as the story needs them. */
export type GoalsInStory = {
  /** Picked now, in order. */
  ids: readonly GoalId[];
  /** When goals were picked, those dropped since included. */
  spans: GoalSpans;
  /** Personal goal for daily distractive minutes, if set. */
  minutes: number | null;
  targets: GoalTargets;
};

export type LifeContext = {
  summaries: DaySummary[];
  pay: DayPay[];
  streakAfterDay: Record<string, number>;
  /** Calm work hours and rank going into each day (`careerByDay`). */
  career: CareerByDay;
  baseline: number | null;
  /** The current day plan, used for past days too (past plans are not stored). */
  day: LifeBlock[];
  /** When John moved in: time before that is not his. */
  startedAt?: number;
  goals?: GoalsInStory;
};

export type LifeRule = (ctx: LifeContext) => LifeEvent[];
