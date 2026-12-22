import { usePurchases } from '@/backend/queries';
import { type Career, careerByDay, careerNow } from '@/domain/life/career';
import { type GoalReview, goalReviews } from '@/domain/life/check-in';
import { type DayPay, dailyPay, type Wallet, wallet } from '@/domain/life/economy';
import { type GoalProgress, goalProgress } from '@/domain/life/goals';
import { glowingRunByDay, happiness, type Mood, moodFor } from '@/domain/life/happiness';
import { type HobbyMastery, masteryNow } from '@/domain/life/mastery';
import { goalTouches, type RoomLife, roomLife } from '@/domain/life/room';
import {
  activityFor,
  blockAt,
  type Hobby,
  type JohnActivity,
  type LifeBlock,
} from '@/domain/life/schedule';
import { furnishing, ownedHobbies, type Purchase, spent } from '@/domain/life/shop';
import { eventRewards, lifeStory } from '@/domain/life/story/story';
import type { LifeEvent } from '@/domain/life/story/types';
import { currentWish, type WishStatus } from '@/domain/life/story/wishes';
import { onVacation } from '@/domain/life/vacation';
import { dayKey } from '@/domain/time';
import { useProgress } from '@/features/progress/useProgress';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import type { RoomSlot } from '@/ui/pixel/room';

export type Life = {
  activity: JohnActivity;
  block: LifeBlock | null;
  today: DayPay | null;
  pay: DayPay[];
  wallet: Wallet;
  happiness: number;
  mood: Mood;
  streak: number;
  purchases: Purchase[];
  furniture: Partial<Record<RoomSlot, string>>;
  hobbies: ReturnType<typeof ownedHobbies>;
  /** Everything that happened to John, oldest day first. */
  story: LifeEvent[];
  /** This week's wish, or null while John is settling in. */
  wish: WishStatus | null;
  /** John's rank now, from calm work hours. */
  career: Career;
  /** Level of each hobby John owns. */
  mastery: Partial<Record<Hobby, HobbyMastery>>;
  /** Visitors, desk and hobby props the room shows right now. */
  room: RoomLife;
  /** Where each of the user's goals stands this week and on its path. */
  goals: GoalProgress[];
  /** Last week's goals for the weekly check-in, if any. */
  goalReviews: GoalReview[];
};

/** John's life right now, derived from history, the day plan and purchases. */
export function useLife(): Life {
  const progress = useProgress();
  const day = useAppStore((s) => s.day);
  const goal = useAppStore((s) => s.goalMinutes);
  const goals = useAppStore((s) => s.goals);
  const goalTargets = useAppStore((s) => s.goalTargets);
  const goalSpans = useAppStore((s) => s.goalSpans);
  const goalCheckIns = useAppStore((s) => s.goalCheckIns);
  const startedAt = useAppStore((s) => s.baselineStartedAt) ?? undefined;
  const vacationDays = useAppStore((s) => s.vacationDays);
  const placements = useAppStore((s) => s.placements);
  const now = useRuntimeStore((s) => s.now);
  const purchases = usePurchases();
  const away = onVacation(vacationDays, now);

  // The React Compiler memoizes this; the inputs only change on history or clock updates.
  const career = careerByDay(progress.summaries, day, startedAt);
  const rankByDay = Object.fromEntries(Object.entries(career).map(([d, c]) => [d, c.rank]));
  const pay = dailyPay({
    summaries: progress.summaries,
    streakAfterDay: progress.streak.afterDay,
    rankByDay,
    baseline: progress.baseline,
    goal,
    day,
    now,
    startedAt,
  });
  const story = lifeStory({
    summaries: progress.summaries,
    pay,
    streakAfterDay: progress.streak.afterDay,
    career,
    baseline: progress.baseline,
    day,
    startedAt,
    goals: { ids: goals, spans: goalSpans, minutes: goal, targets: goalTargets },
  });
  const goalContext = { plan: day, goalMinutes: goal, spans: goalSpans };
  const hobbies = ownedHobbies(purchases);
  const block = away ? null : blockAt(day, new Date(now));
  const value = happiness(progress.summaries);
  const furnished = furnishing(purchases, placements);
  const furniture: Partial<Record<RoomSlot, string>> = {};
  for (const [slot, item] of Object.entries(furnished)) furniture[slot as RoomSlot] = item.id;
  const mood = moodFor(value);
  const wish = currentWish(progress.summaries, progress.baseline, now);
  const careerToday = careerNow(progress.summaries, day, startedAt, career);
  const mastery = masteryNow(progress.summaries, day, hobbies, startedAt);
  return {
    activity: away ? 'vacation' : activityFor(block),
    block,
    today: pay.at(-1) ?? null,
    pay,
    wallet: wallet(pay, spent(purchases), eventRewards(story)),
    happiness: value,
    mood,
    streak: progress.streak.current,
    purchases,
    furniture,
    hobbies,
    story,
    wish,
    career: careerToday,
    mastery,
    room: roomLife(
      {
        streak: progress.streak.current,
        glowingDays: Object.values(glowingRunByDay(progress.summaries)).at(-1) ?? 0,
        wishDone: wish?.done ?? false,
      },
      careerToday.rank.id,
      mastery,
      dayKey(now),
      goalTouches(story, goals),
    ),
    goals: goals.map((g) => goalProgress(g, progress.summaries, goalContext, now, goalTargets)),
    goalReviews: goalReviews({
      goals,
      summaries: progress.summaries,
      ctx: goalContext,
      targets: goalTargets,
      checkIns: goalCheckIns,
      now,
    }),
  };
}
