import { usePurchases } from '@/backend/queries';
import { type DayPay, dailyPay, type Wallet, wallet } from '@/domain/life/economy';
import { happiness, type Mood, moodFor } from '@/domain/life/happiness';
import { activityFor, blockAt, type JohnActivity, type LifeBlock } from '@/domain/life/schedule';
import { furnishing, ownedHobbies, type Purchase, spent } from '@/domain/life/shop';
import { eventRewards, lifeStory } from '@/domain/life/story/story';
import type { LifeEvent } from '@/domain/life/story/types';
import { currentWish, type WishStatus } from '@/domain/life/story/wishes';
import { onVacation } from '@/domain/life/vacation';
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
};

/** John's life right now, derived from history, the day plan and purchases. */
export function useLife(): Life {
  const progress = useProgress();
  const day = useAppStore((s) => s.day);
  const goal = useAppStore((s) => s.goalMinutes);
  const startedAt = useAppStore((s) => s.baselineStartedAt) ?? undefined;
  const vacationDays = useAppStore((s) => s.vacationDays);
  const placements = useAppStore((s) => s.placements);
  const now = useRuntimeStore((s) => s.now);
  const purchases = usePurchases();
  const away = onVacation(vacationDays, now);

  // The React Compiler memoizes this; the inputs only change on history or clock updates.
  const pay = dailyPay({
    summaries: progress.summaries,
    streakAfterDay: progress.streak.afterDay,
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
    baseline: progress.baseline,
    day,
  });
  const block = away ? null : blockAt(day, new Date(now));
  const value = happiness(progress.summaries);
  const room = furnishing(purchases, placements);
  const furniture: Partial<Record<RoomSlot, string>> = {};
  for (const [slot, item] of Object.entries(room)) furniture[slot as RoomSlot] = item.id;
  return {
    activity: away ? 'vacation' : activityFor(block),
    block,
    today: pay.at(-1) ?? null,
    pay,
    wallet: wallet(pay, spent(purchases), eventRewards(story)),
    happiness: value,
    mood: moodFor(value),
    streak: progress.streak.current,
    purchases,
    furniture,
    hobbies: ownedHobbies(purchases),
    story,
    wish: currentWish(progress.summaries, progress.baseline, now),
  };
}
