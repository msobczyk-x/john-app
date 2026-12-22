# Test gates

A roadmap stage in [plan.md](plan.md#10-roadmap) counts as done only when every
box in its gate is checked. Tick the boxes in the commit that closes the stage.

- **Automated** checks run in `pnpm check` (lint, format, typecheck, `jest`),
  which also runs on pre-push.
- **Device** checks run on a physical iPhone (Screen Time) or the iOS simulator
  with argent (UI).
- **Product** checks are measured with real users.

## Always (every change)

- [ ] `pnpm check` is green.
- [ ] Nothing in `src/domain/` imports React Native or Expo.
- [ ] New domain logic ships with Jest tests in `src/domain/__tests__/`.
- [ ] A new architectural decision has an ADR in `docs/adr/`.

## Gate A — Tech PoC

Automated

- [x] The day schedule maps to monitoring intervals within the 19-activity
      budget, including an overnight Sleep block and weekday-only blocks
      (`src/domain/__tests__/schedule.test.ts`).
- [x] Shield copy per activity and sprite integrity
      (`src/domain/__tests__/shield.test.ts`).
- [x] The patched ShieldConfiguration extension compiles (iOS simulator
      build).

Device (physical iPhone)

- [ ] A Work block shields the distraction list at its start and lifts the
      shield at its end.
- [ ] The shield shows John's activity image and copy (patched library).
- [ ] "Let him work" is recorded as an urge resisted after the next sync.
- [ ] "I need access" opens `unlock/…`, and `temporaryUnlock` re-shields when it
      runs out.

Admin

- [ ] Family Controls distribution request submitted for the app and all 4
      extensions.
- [x] Android parked: `accessibilityEngine` is `false`, the app still
      typechecks.

## Gate B — Core game

Automated

- [x] Payout golden test: improvement 50%, streak 7, 6 h worked → ×1.605 and
      963 coins.
- [x] Multiplier caps hold (improvement ≤ 0.5, streak ≤ 30 days).
- [x] An unlock lowers that day's bonus and never the balance.
- [x] Balance = earnings − purchases, and a purchase above the balance is
      rejected.
- [ ] Purchases survive a reload (backend contract tests for `purchases`;
      memory adapter covered, SQLite still to check on device).
- [x] John's activity at time T matches the schedule for every block kind.

UI (argent, iOS simulator)

- [x] Home shows the activity that matches the clock (checked: Work block, 11:13).
- [x] Buying an item shows it in the room (Little plant; guitar unlocked with LP).
- [x] Screenshot diffs of the 4 activity states in light and dark (baselines in
      [docs/qa/baselines](qa/baselines), recipe in [docs/qa](qa/README.md)).

Performance

- [x] The room scene holds 60 fps (120 on ProMotion) in the argent profiler.
      Measured on the iPhone 17 Pro simulator, dev build, Home with the room
      animating, 10 s windows: the JS thread ran 58.3 fps with 22 frames over
      20 ms (worst 43 ms) because each 700 ms sprite step re-rendered the room
      in React. The step now runs on the UI thread and the canvas redraws only
      when the frame changes: 60.0 fps, 0 frames over 20 ms, worst 17 ms, and
      the JS thread's sampled time fell from 1,675 ms to under 200 ms. The
      simulator runs at 60 Hz, so 120 Hz still needs a ProMotion device.

## Gate C — Habit engine

Automated

- [x] Initial, rolling 28-day and goal baselines.
- [x] Maintenance bonus: at or below the goal, `improvementMult` is at its
      maximum.
- [x] Streak multiplier and freezes.
- [x] A vacation day does not break the streak (`vacation.test.ts`; checked on
      the simulator).
- [x] Weekly summary figures (Time Reclaimed, best day; earnings are joined
      from `dailyPay` by day).
- [x] Pay starts when John moves in, not at the start of that day's work
      block.

UI

- [x] Onboarding walked end to end on the iOS simulator with argent
      (welcome → meet John → permissions → apps picker → your day → Home;
      since Gate F, meeting John is the goals conversation).
- [x] Onboarding e2e test recorded with `argent-qa-e2e` and passing twice
      (`.argent/e2e/qa-onboarding-first-run.yaml`; run with
      `argent e2e run qa-onboarding-first-run --platform ios` on a dev build,
      Screen Time already authorized on the simulator).
- [x] The widget shows John's current activity
      (`docs/qa/widget-working.png`: during a work block the home-screen
      widget shows John at his desk, "John is working · Work · until 17:00",
      with the same streak and money as Home).

## Gate D — Validation

- [ ] Go/no-go thresholds confirmed before the test starts. **Proposed** (edit
      and tick when agreed):
  - Median Weekly Time Reclaimed in week 3 ≥ 3 h (about 25 min a day).
  - Restriction retention: ≥ 60% of testers still have blocking on at D30
    (≥ 80% at D7).
  - Median time in john. itself ≤ 5 min a day.
  - At least 30 testers send a D30 report.
- [x] Results can be collected without analytics: opt-in share from
      Progress (`src/domain/life/metrics.ts`, tested).
- [ ] TestFlight with 30–50 users for at least 4 weeks.
- [ ] Reported: Weekly Time Reclaimed, restriction retention at D7 and D30,
      median time in the app.

## Gate E — Life story

Automated

- [x] The story is deterministic: the same history tells the same events, with
      unique ids, in day order (`story.test.ts`).
- [x] Every finished day has one or two moments, today none, and a kind of
      line repeats only after all its siblings were told (`story.test.ts`).
- [x] A slip day gets a gentle line, never a guilty one (`story.test.ts`).
- [x] Each achievement fires once, on its first qualifying finished day
      (`story.test.ts`).
- [x] A wish comes true once, on the day its target is reached; a missed week
      emits nothing and takes nothing; wish rewards join the wallet
      (`wishes.test.ts`).
- [x] Promotions and hobby levels fire once on the crossing day, ranks never
      go down, and the raise is base pay that unlocks never trim; the payout
      golden days stay pinned (`career.test.ts`, `economy.test.ts`).
- [x] Visitors arrive as an event only the first time; the room with no life
      renders exactly as before (`room.test.ts`, `ui/pixel/__tests__`).

UI (argent, iOS simulator)

- [x] The payday card leads with the day's moments and lists unseen
      achievements.
- [x] The diary lists every finished day, newest first.
- [x] Home shows John's wish, and its reward shows in Life Points.
- [x] Home shows the rank, and the pay sheet's rows, raise included, add up
      to the total.
- [x] The Progress tab shows the rank and hobby levels.
- [x] The Home room shows the cat, the friend, the bird, the desk decor and
      the hobby prop, and its label names the visitors.

## Gate F — Goals with John

Plan: [plans/john-goals.md](plans/john-goals.md) · [ADR 0010](adr/0010-shared-goals.md)

Automated

- [x] Each goal's kept-day rule; settling-in and vacation days don't count; the
      week settling in ends asks for less; targets stay within the plan's days
      (`goals.test.ts`).
- [x] Milestones at 1, 2 and 4 kept weeks that need not be in a row; a missed
      week costs nothing (`goals.test.ts`).
- [x] Unlocks are tallied by the work or sleep block they fell in
      (`gamification.test.ts`).
- [x] Store v6 turns the old single goal into `goals` (`migrations.test.ts`).
- [x] Goal moments in John's voice only for the chosen goals; one `goal` event
      per milestone (`goal-story.test.ts`).
- [x] Each milestone adds its room touch and album photo (`room.test.ts`,
      `album.test.ts`).
- [x] The weekly check-in moves a target by one day within bounds, or swaps a
      goal (`goals.test.ts`, `app-store.test.ts`, `copy.test.ts`).

UI (argent, iOS simulator)

- [x] Onboarding opens as a conversation with John; 1–3 goals (a 4th is
      refused, Continue is disabled with none); then permissions → apps → your
      day → Home (`docs/qa/intro-goals.png`).
- [x] The intro reads well with VoiceOver (bubbles read as "John: …", chips as
      checkboxes with their state), and Reduce Motion shows every line at once
      with no typing dots.
- [x] Onboarding QA e2e test updated and passing twice
      (`.argent/e2e/qa-onboarding-first-run.yaml`).
- [x] Home shows a journey card per goal, with the learning copy while
      settling in.
- [x] Diary and payday card show goal lines.
- [x] Room touches and album photos show for reached milestones
      (`docs/qa/goals-room.png`, `docs/qa/goals-album.png`).
- [x] The weekly summary reviews each goal and the check-in choice sticks
      after a restart (`docs/qa/goals-checkin.png`).
