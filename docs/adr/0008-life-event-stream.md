# 0008. One life-event stream for everything that happens to John

- Status: Accepted
- Date: 2026-12-18

## Context

The core loop runs out once the 20 shop items are bought, and the payday card
shows numbers rather than John's life. The next mechanics (diary moments,
hobby mastery, a career ladder, a weekly wish, visitors) all need to say "this
happened to John on this day" and celebrate it once.

Today every such thing has its own path: `seenPayday`, `seenAchievements` and a
dead `seenLevel` in the app store, and a separate payday modal and achievement
toast in `Celebrations.tsx`. Adding five mechanics that way means five more
seen-flags, five more celebration branches, and rewards wired into `wallet`
one by one.

## Decision

- **One stream.** `lifeStory(ctx)` in `src/domain/life/story/` turns derived
  history (day summaries, daily pay, streak, the day plan) into a sorted list
  of typed `LifeEvent`s. Each mechanic is a rule, `(ctx) => LifeEvent[]`, in a
  registry. Adding a mechanic means one rule and one event variant.
- **Derived, like the economy (ADR 0007).** Nothing is stored. Events belong
  to finished days only, and their ids come from the rule, the day and a key,
  so the same history always tells the same story. Text is picked from copy
  tables by a hash of the day, never by `Math.random`.
- **One cursor.** The store keeps `seenStoryDay`, the last finished day whose
  events were shown. It replaces `seenPayday`, `seenAchievements` and
  `seenLevel`. The payday card shows the latest unseen day's pay and moments,
  plus every achievement from all unseen days.
- **State is not an event.** Things that hold while a condition holds (a
  visitor while the streak lasts, the current rank) are selectors, not events.
  Only the moment they start is an event.
- **Achievements become events.** An achievement fires on the first finished
  day its condition holds. Since only finished days count, achievements show
  on payday, not mid-day.
- **Rewards wait.** Stage 1 events pay nothing. When the weekly wish lands, an
  `eventRewards(events)` total joins `wallet()` next to pay, so the balance
  stays derived.

Rules must follow the guardrails: no reward for opening the app, no randomness
that feels like a lootbox, and no event that takes anything away.

## Consequences

- One place to add mechanics, one way to celebrate, one seen-field.
- Rewording copy or rebalancing a rule changes the past story too, the same
  trade ADR 0007 makes for pay. Pin moment selection with tests.
- Moments use the current day plan for past days, because past plans are not
  stored. A changed hobby retells old days with the new hobby. Accepted for
  the MVP.
- An achievement earned during the day now waits for payday instead of
  showing a toast at once.
