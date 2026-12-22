# 0010. Shared goals, counted in kept days

- Status: Accepted
- Date: 2026-12-18

## Context

Onboarding asked for one goal and used it only to tune the starting day. The
user never saw it again. John should follow what the user wants out of life
and show progress on it, without new Screen Time data (usage minutes never
reach JS, see plan §3) and without changing the economy (ADR 0007).

## Decision

- **1–3 goals from a fixed set** (`src/domain/life/goals.ts`): scroll less,
  sleep better, focus at work, more hobby time, be present. A goal belongs to
  the user and to John alike ("we sleep better").
- **Each goal is a kept-day rule over `DaySummary`**, counted like wishes:
  finished, ordinary days only (no settling-in week, no vacation). Sleep and
  focus need to know when an unlock happened, so `buildDaySummaries` takes the
  day plan and adds `unlocksByBlock` (unlocks per block kind, on the day the block started,
  from `occurrenceAt` in `schedule.ts`). The tally uses today's
  plan for past days, the same trade `LifeContext.day` already makes.
- **A kept week meets the weekly target.** Defaults are 5/5/4/4/3 days, capped
  at the days the plan allows (focus counts only workdays). The user can tune
  a target in the weekly check-in. `goalTargets` stores each change with the
  week it starts from, and a change only reaches forward: weeks already kept,
  and the milestones they earned, keep the target they were kept with. The week
  the settling-in ends asks for less.
- **Check-in answers are stored per goal.** `goalCheckIns` keeps each goal's
  latest answer with the week it reviewed, so a goal is asked about once a week.
  A new target starts this week, or next Monday when this week is already met.
- **Picks are dated by day.** `goalSpans` stores, per goal, the days it was
  picked (`from`, and `until` exclusive) as local dates, so travel can't move
  them. A goal counts only inside its spans. Week dates would erase a milestone the old goal earned this week, or credit
  the new goal with days before it was picked. The week a goal is picked asks
  for less, by the days before the pick. Days after a drop do not lower the
  target, so dropping a goal never earns it a milestone. A goal picked again
  carries on from its kept weeks, and the story still tells the milestones of
  goals the user dropped. A goal without spans has always counted, so the store
  stays at v6.
- **The journey has milestones at 1, 2 and 4 kept weeks**, which need not be
  in a row. A missed week costs nothing. Milestones are life events (ADR 0008)
  and change only cosmetics: room touches and album photos. They pay nothing.
- **Store v6** replaces `goal` with `goals: GoalId[]` and `goalTargets`. The
  migration (`src/stores/migrations.ts`) carries an existing pick over.

## Consequences

- Goal progress is derived, so it can't drift. Like pay, it is retold if the
  plan changes. A target change is the exception: it is dated, so the diary's
  past milestones stay where they are.
- John's goal lines are moment kinds (`GOAL_MOMENTS`), so they share the diary's
  line rotation, its two-a-day cap and its finished-days rule. A goal line ranks
  after holidays and streak milestones and ahead of the everyday lines.
- Goals overlap with wishes on purpose: a wish is John's weekly whim and a goal
  is the user's long-term aim. Neither punishes.
- Goals need no native work. Adding a goal means adding a rule, a title and
  copy.
- An unlock counts against the block it fell in, on the day that block
  started, so a slip at 01:00 marks the night that began the evening before.
- Settling-in and vacation days shrink a week's target in proportion to the
  days the goal could be kept, and a week with none left is not tracked.
