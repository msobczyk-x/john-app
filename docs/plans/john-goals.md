# Onboarding with John, and goals he follows

Source: user interview (2026-12-18): John introduces himself in a dialogue, the
user picks 1–3 shared goals measured from data the app already has, and John
shows progress through a Home journey, his own voice, the room and album, and a
weekly check-in. Builds on docs/plan.md §6 (onboarding) and ADR 0008 (event
stream).

Each task gets its own branch, stacked on the one before, and a PR on
`origin` (GitHub).

## Goals and how each is measured

A goal is John's as much as the user's ("we sleep better"). Each goal counts
**kept days** from finished, ordinary days (not the settling-in week, not
vacation), the same way wishes count today:

| Goal          | A day is kept when…                                      | Weekly target |
| ------------- | -------------------------------------------------------- | ------------- |
| Scroll less   | the free-time limit held (at or under the personal goal) | 5 of 7        |
| Sleep better  | no unlock or emergency pass during the sleep block       | 5 of 7        |
| Focus at work | a workday with no unlock during the work block           | 4 workdays    |
| More hobbies  | the hobby block came on a day the free-time limit held   | 4 of 7        |
| Be present    | a good day: every limit kept, no emergency pass          | 3 of 7        |

A **kept week** meets the target. The journey has milestones at 1, 2 and 4 kept
weeks, and the weeks do not need to be in a row. A missed week costs nothing.
Milestones change the room and add album photos and pay nothing, so the economy
is unchanged.

## Requirements

- R1: Goals are measured from stored history — accepted when: unit tests show,
  for each of the 5 goals, which days count as kept (including settling-in and
  vacation days not counting), the week's progress against the target, and
  milestones reached at 1, 2 and 4 kept weeks that need not be in a row.
- R2: Onboarding opens as a conversation with John — accepted when: on the
  simulator, John stands in his flat and speaks in speech bubbles. He introduces
  himself and asks what you want from life, you answer with chips, and he reacts
  to each goal you pick. Then the flow continues to permissions → apps → your
  day → Home.
- R3: The user picks 1–3 goals, and existing installs keep theirs — accepted
  when: Continue stays disabled with no goal selected, a 4th goal can't be
  selected, the picked goals are stored and tune the starting day, and a store
  migration test turns the old single `goal` into `goals: [goal]`.
- R4: Home shows the goal journey — accepted when: Home has a card for each goal
  showing this week's kept days against the target and a 4-week path with the
  milestones reached. During the settling-in week it says John is learning your
  rhythm. Checked on the simulator with demo history.
- R5: John talks about the goals — accepted when: tests show diary moments and
  the payday card mentioning a goal (e.g. "Three calm nights in a row. I feel
  rested."), picked only for goals the user chose, and a `goal` milestone event
  in the story stream. Both are visible on the simulator.
- R6: Milestones show in the room and the album — accepted when: tests show each
  goal's milestones adding a room touch (a cosmetic selector over state) and an
  album photo with a locked placeholder before it is earned. `pnpm room`
  previews and the simulator show them.
- R7: A weekly check-in reviews each goal — accepted when: the weekly summary
  shows each goal's kept days for the week, John asks to keep it, make it a bit
  harder or ease off (this moves the target by one day, within bounds), or swap
  the goal, and the choice is stored. Covered by tests and checked on the
  simulator.
- R8: The intro works with VoiceOver and Reduced Motion — accepted when: each
  bubble is announced as John's line, the chips are announced as checkboxes with
  their state, and with Reduce Motion on the bubbles appear without a typing
  animation.
- R9: Quality gates hold — accepted when: `pnpm check` exits 0 on every task,
  the onboarding QA e2e test (`.argent/e2e/qa-onboarding-first-run.yaml`) is
  updated to the new flow and passes twice in a row, and docs/test-gates.md has
  a Gate F that is ticked with evidence.

## Tasks

- [x] T1: Goals domain, store migration, ADR and Gate F — covers R1, R3 (store), R9
      done when:
  - `pnpm exec jest src/domain/__tests__/goals.test.ts` passes: kept-day rules
    for all 5 goals, settling-in and vacation days ignored, week progress,
    milestones at 1/2/4 kept weeks that need not be in a row
  - the per-block unlock tally that sleep and focus need (unlocks during the sleep
    and work blocks) has tests in the summary tests
  - the store migration test passes: old `goal` → `goals: [goal]`, and none →
    `[]`
  - `docs/adr/0010-shared-goals.md` exists, and docs/test-gates.md has Gate F with
    unticked boxes
  - `pnpm check` exits 0
    branch: plan/john-goals/t1-goals-domain · base: main · PR: https://github.com/msobczyk-x/john-app/pull/1
    evidence:
  - goals.test.ts → pass → `pnpm exec jest src/domain/__tests__/goals.test.ts` → 14 passed
    (kept-day rules for all 5 goals, incl. no sleep block; settling-in and vacation
    shrink the target; a weekend-only remainder skips focus; milestones 1/2/4 not in a
    row; missed weeks cost nothing)
  - block unlock tally → pass → `gamification.test.ts` "tallies unlocks by the block
    they fell in, on the day it started" (03:00 counts toward the night before)
  - store migration → pass → `pnpm exec jest src/stores` → 4 passed
  - ADR 0010 and Gate F → pass → `docs/adr/0010-shared-goals.md`, Gate F in
    docs/test-gates.md (automated boxes ticked, the rest open), stage F in plan.md
  - `pnpm check` → pass → exit 0, 245 tests, re-run after review and simplify
  - review: 4 of 5 findings fixed (night attribution, partial-week and vacation
    targets, sleep needs a sleep block); "plan edits retell history" kept as the
    trade pay and career already make (ADR 0010)
  - simplify: shared `life/weeks.ts`, `occurrenceAt`, `unlocksByBlock`, shared
    `countedDay`/`limitKept`, `metOn`; skipped dropping `goalTargets` (T6 needs it)
    and a shared test fixture (outside scope)

- [x] T2: Conversation with John in onboarding — covers R2, R3 (UI), R8, R9 (e2e)
      done when:
  - simulator (argent): fresh install → the intro dialogue → pick 2 goals (a 4th
    is refused, Continue is disabled with none) → permissions → apps → your
    day → Home; screenshots in `docs/qa/`
  - VoiceOver labels checked with `describe`: bubbles as John's lines, chips as
    checkboxes with checked state; Reduce Motion on → no typing animation
  - `.argent/e2e/qa-onboarding-first-run.yaml` updated, passes twice in a row
  - `pnpm check` exits 0
    branch: plan/john-goals/t2-intro · base: plan/john-goals/t1-goals-domain · PR: https://github.com/msobczyk-x/john-app/pull/2
    evidence:
  - simulator walk → pass → argent on iPhone 17 (iOS 26.5): Welcome → John's
    intro (3 lines with typing dots, then 5 goal chips) → picked Sleep better,
    Focus at work, Be present, each with John's reply; a 4th chip is disabled
    ("Up to 3 goals") and a tap on it does nothing; Continue disabled with none;
    unchecking removes the reply → permissions → apps → your day → Home
    ("Settling in · day 1 of 7"); `docs/qa/intro-goals.png`
  - VoiceOver → pass → `describe`: bubbles are "John: …", chips are checkboxes
    with checked/unchecked state
  - Reduce Motion → pass → `defaults write com.apple.Accessibility
ReduceMotionEnabled` + restart: all 3 lines and the chips show at once, no
    typing dots
  - e2e → pass → `qa-onboarding-first-run` 44/44 twice in a row, before and again
    after review and simplify
  - `pnpm check` → pass → exit 0, 246 tests
  - review: 1 finding fixed (a reply after uncheck + re-pick skipped the typing
    pause; lines are now tracked by text), re-checked on the simulator
  - simplify: meet uses `Screen` (new `header` and `followEnd`), chip names come
    from `GOALS`, the cap line reads `MAX_GOALS`, one announcement per line, no
    double dimming; skipped a shared Chip with the unlock screen (outside scope)
  - note: the shared iPhone 17 Pro simulator was in use by another session, so
    checks ran on the "iPhone 17 (iOS 26.5) results" simulator with the same dev
    build

- [x] T3: Goal journey on Home — covers R4
      done when:
  - component-free selector tests (`goals.test.ts`) for the card model: week
    kept/target, path of 4 weeks, settling-in state
  - simulator: with demo history, Home shows a card per goal with kept days
    and milestones; during settling-in it shows the learning copy; screenshots
    light and dark
  - `pnpm check` exits 0
    branch: plan/john-goals/t3-journey · base: plan/john-goals/t2-intro · PR: https://github.com/msobczyk-x/john-app/pull/3
    evidence:
  - selector tests → pass → `pnpm exec jest goals.test.ts`: this week's kept
    days against the target mid-week, the kept-week path, and why a goal is
    paused (settling in, days off, no time in John's day for it)
  - simulator, settling in → pass → argent on iPhone 17 (iOS 26.5): after
    onboarding, Home shows "Our goals" with "Starts counting once John has
    settled in" for each goal and no path; `docs/qa/goals-settling.png`
  - simulator, demo history → pass → Seed demo history: "Sleep better · 4 of 5
    nights this week · 1 kept week · next milestone at 2", "Focus at work · Kept
    this week · 4 workdays"; `docs/qa/goals-journey-light.png`,
    `docs/qa/goals-journey-dark.png`
  - VoiceOver → pass → `describe`: each goal reads as one line, e.g. "Sleep
    better. 4 of 5 nights this week. 1 kept week · next milestone at 2."
  - e2e → pass → `qa-onboarding-first-run` 45/45 twice; it now waits on an
    element that stays on screen (the goals card pushes today's pay down) and
    asserts the settling-in goal line
  - `pnpm check` → pass → exit 0, 250 tests
  - found on the way: a catch-up payday card taller than the screen hid its
    Nice button, so it could not be closed; the card now scrolls (re-checked
    with the 12-day demo)
  - review: 2 findings fixed (a goal with no block in John's day, or a week
    fully covered by settling-in, read "Days off this week"); `goalProgress`
    now says why it is paused
  - simplify: settling in comes from Home's own settling-in date rule instead
    of a second rule; `goalsNow` dropped; `PathBar` split out; `GOAL_REPLY`
    is a plain record; goal icons share `iconFor`. Skipped: shared `IconTile`
    and progress-track components (would touch four other screens), grouping
    weeks once for all goals (under 1 ms at a year of history), and pinning
    the payday button outside the scroll

- [x] T4: John's voice and goal milestone events — covers R5
      done when:
  - story tests: goal moments only for the chosen goals, deterministic picks,
    `goal` milestone event once per milestone, payday card line
  - simulator: Diary and payday card show a goal line with demo history
  - `pnpm check` exits 0
    branch: plan/john-goals/t4-voice · base: plan/john-goals/t3-journey · PR: https://github.com/msobczyk-x/john-app/pull/4
    evidence:
  - story tests → pass → `pnpm exec jest goal-story.test.ts`:
    - no goal lines without goals, and only lines about the picked goals;
    - the third kept night in a row in John's words, and a restless night starts
      the run over while a day off does not;
    - a met line wins over a run line;
    - one goal line a day, for the goal picked first;
    - the same lines for the same history;
    - each milestone once, on the day its kept week was met, after the day's
      moments;
    - a goal line takes a slot within the two-a-day cap and is never told for an
      unfinished day.
  - target changes → pass → `goals.test.ts`: a raised target reaches forward
    only, so the first kept week and its milestone stay put
  - simulator → pass → argent on iPhone 17 (iOS 26.5), after onboarding with
    Sleep better and Focus at work plus Seed demo history:
    - the payday card leads with "Focused all week. My boss asked what my secret
      is." and lists "Goal milestones: Sleep better: first kept week, Focus at
      work: first kept week" (`docs/qa/goals-payday.png`);
    - the diary shows the goal lines on Dec 15–17 and "Focus at work: first kept
      week" under Dec 17 (`docs/qa/goals-diary.png`);
    - Home's diary preview shows the goal line.
  - e2e → pass → `qa-onboarding-first-run` 45/45 after the changes
  - `pnpm check` → pass → exit 0, 263 tests
  - review: 1 finding fixed. Milestones were recomputed from today's targets, so
    T6's harder or easier choice would have moved past milestones. Target changes
    are now dated and reach forward only (ADR 0010 updated).
  - simplify:
    - goal lines are now moment kinds in `MOMENTS`, sharing rotation, the cap and
      the finished-day rule, instead of a parallel rule that added a third line;
    - `goalsRule` emits milestone events only;
    - `missedOn` sits next to `keptOn`;
    - `FINAL_MILESTONE` is defined once;
    - `countWord` is shared with the intro.
    - Skipped: a shared row component for the diary and payday sections (wishes
      and visitors repeat the same pattern; a separate cleanup), and computing
      goal weeks once across the two rules (negligible).

T1–T4 were merged into `main` on 2026-12-22 (PRs #1–#4, merge commits). T5 and T6
were then split to fit the 300-line budget. T6a is new: the story is derived from
the goals picked now, so without it a swap would erase the old goal's milestones
and credit the new goal for weeks before it was picked.

- [x] T5a: Show goal keepsakes in John's room — covers R6 (room), R9
      kind: behavior
      size: ~210 lines · files: src/domain/life/room.ts, src/ui/pixel/room.ts,
      src/features/life/copy.ts, src/features/life/useLife.ts, src/app/(tabs)/index.tsx,
      scripts/render-room.mjs, scripts/render-day.mjs, and the two room tests
      review: `goalTouches` as a pure selector over story events, and the ledge art
      context: the code is already in the tree, uncommitted; finish it, do not start
      over. `goalTouches(events, picked)` reads goal events from the story, but its
      tests still call an older signature that took goal progress. `pnpm check` fails
      on lint, types and those tests. A touch is a cosmetic: it is never taken away.
      done when:
  - `pnpm exec jest room` passes, with cases for: a keepsake only once a goal has a
    milestone, picked goals first in pick order, an earlier goal keeping its
    keepsake, at most 3, and the level at milestones 1/2/4
  - `pnpm room <dir>` renders the goals-first, goals-three and goals-others-lamp
    previews with the keepsakes visible and not overlapping other wall items
  - simulator with demo history: Home shows the ledge, and the room's
    accessibility label names the goals
  - `pnpm check` exits 0
    branch: plan/john-goals/t5-room · base: main · PR: https://github.com/msobczyk-x/john-app/pull/5
    evidence:
  - room tests → pass → `pnpm exec jest room` → 68 passed (first milestone, pick
    order, an earlier goal keeps its keepsake, at most 3, levels at 1/2/4)
  - previews → pass → `pnpm room <dir>`: a plain keepsake, a ribbon at the second
    milestone, gold at the last; none covers a wall item (tall ones touch the
    poster's lower edge)
  - simulator, demo history → pass → argent on iPhone 17 (iOS 26.5): the ledge
    shows the moon with its ribbon and the clipboard; the room label ends "A
    little shelf keeps mementos of our goals: Sleep better and Focus at work.";
    `docs/qa/goals-room.png`
  - `pnpm check` → pass → exit 0, 273 tests
  - review: 2 findings fixed (a visiting friend hid the ribbon; the phone keepsake
    merged with the poster's frame)
  - simplify: the ledge joins the existing wall decor layers

- [x] T5b: Add a photo per goal milestone to the album — covers R6 (album), R9
      kind: behavior
      size: ~120 lines · files: src/domain/life/album.ts, src/app/album.tsx,
      src/app/(tabs)/progress.tsx, `src/domain/__tests__/album.test.ts`,
      docs/test-gates.md
      review: which goal pages exist (picked goals locked or taken, earlier goals only
      when taken) and their order
      context: the finished-looking first version is saved in
      `/Users/maciejsobczyk/Developer/Personal/screen-time-block/.git/john-goals-t5b.patch` and is applied
      before you start; finish it. `pnpm check` fails on a type error in `album.ts`, and
      one test ("hold no pages for goals the user did not pick") predates earlier goals
      keeping their pages. `LifeEvent`s of kind goal are the source of truth
      done when:
  - `pnpm exec jest album` passes, with cases for: a locked page per milestone of
    each picked goal, the date once reached, an earlier goal showing only the pages
    it earned, no pages for a goal never picked, and the scene showing the keepsake
    at that milestone's level
  - simulator with demo history: the album shows a taken and a locked goal photo
  - docs/test-gates.md Gate F ticks the two room-and-album boxes and the
    goal-moments box that T4 proved (`goal-story.test.ts`)
  - `pnpm check` exits 0
    branch: plan/john-goals/t5b-album · base: plan/john-goals/t5-room · PR: https://github.com/msobczyk-x/john-app/pull/6
    evidence:
  - album tests → pass → `pnpm exec jest album` → 9 passed, all five cases covered
  - simulator, demo history → pass → argent on iPhone 17 (iOS 26.5): 8 of 34
    photos; "Sleep better" first and two kept weeks and "Focus at work" first kept
    week are dated, the other goal pages are locked; `docs/qa/goals-album.png`
  - Gate F → pass → the goal-moments, room-and-album and album UI boxes are ticked,
    and each cited test and screenshot exists
  - `pnpm check` → pass → exit 0, 278 tests
  - review: 1 finding fixed (a test name did not say what it proved)
  - simplify: `album()` lists picked goals, earlier earned pages, then fixed pages

- [x] T6a: Count a goal only while it is picked — covers R7 (swap), R9
  - kind: behavior
  - size: ~250 lines · files: src/domain/life/goals.ts, src/domain/life/story/goals.ts,
    src/domain/life/story/types.ts, src/stores/app-store.ts, src/features/life/useLife.ts,
    GoalsCard copy, their tests, docs/adr/0010-shared-goals.md
  - review: which days count for a swapped goal, and that history without swaps reads
    exactly as it did
  - context: `lifeStory` and `goalProgress` derive everything from `goals` (picked now).
    Store dated picks beside it as `goalSpans`: per goal, a list of
    `{ from: string | null; until: string | null }`, local days (YYYY-MM-DD, so a time
    zone change moves nothing), oldest first, `until`
    exclusive. Days, not weeks: a week-dated swap would erase a milestone the old goal
    already earned this week, or backdate one for the new goal. A picked goal with no
    span has always counted, so existing installs need no migration (zustand merges
    the `{}` default) and STORE_VERSION stays 6.
    Counting rules: a day outside the spans is never kept and ends a run. In the week
    a goal is picked, the target shrinks by the days before the week's first picked
    day, as settling-in does (`scaledWeekTarget`). Days after a goal is dropped, or in
    a gap after it was picked that week, do NOT shrink the target, so dropping a goal
    can never earn it a milestone. When the first week has no countable day left (focus
    picked on a Saturday), progress is paused with a new reason saying it starts Monday.
    Store action `swapGoal(from goal, to goal, day)` replaces the goal in place in
    `goals`, closes its span and opens one for the new goal. A goal picked again
    carries on from the kept weeks it had. Story lines and milestone events cover every
    goal ever picked (picked now first, then earlier ones), inside its spans; Home
    progress covers picked goals. Onboarding toggles goals freely through `setGoals`
    and must leave no spans. `goalTouches` and `album` already accept events of
    earlier goals.
  - done when:
    - tests: after a mid-week swap the old goal keeps every milestone event, keepsake
      and photo it had, and gains none; the new goal has 0 kept weeks and no lines or
      events before its first day; a goal picked again resumes its count; with no
      spans, results are unchanged; a goal picked on a day with nothing left to count
      that week is paused until Monday
    - store test: `swapGoal` keeps the goal's position, ignores a goal already picked
      and a goal not picked, and a swap out and back on the same day leaves no empty or
      duplicate span
    - ADR 0010 records dated picks and why
    - `pnpm check` exits 0
  - branch: plan/john-goals/t6a-spans · base: plan/john-goals/t5b-album · PR: https://github.com/msobczyk-x/john-app/pull/7
  - evidence:
    - swap tests → pass → `pnpm exec jest goals goal-story app-store album room` → 121
      passed; also pass with TZ set to Tokyo and Los Angeles
    - scratch fuzz → pass → 0 milestones added or removed in ~52,000 swaps with no day
      off on the swap day; histories without swaps equal the previous version. A day
      off already lowers its week's target afterwards, swap or not
    - store tests → pass → place kept, invalid swaps ignored, no empty or double span
    - ADR 0010 → pass → "Picks are dated by day"
    - `pnpm check` → pass → exit 0, 290 tests
    - review: 1 finding fixed (timestamps moved the swap day after travel; spans are
      now local dates)
    - known: when two goals earned a line on one past day, a swap can change which
      one the diary shows

- [x] T6b: Decide the weekly check-in's choices — covers R7 (rules), R9
      kind: behavior
      size: ~220 lines · files: src/domain/life/check-in.ts (new), its test,
      src/stores/app-store.ts, src/features/life/useLife.ts or a small hook
      review: when a goal is offered for check-in, and the week a change starts
      context: pure rules plus stored answers, no screens. The check-in reviews the last
      finished Monday–Sunday week, the one `weeklyReflection` shows when it is not
      `partial`. A picked goal is offered when `goalWeeks` has that week for it and it
      has not been answered for that week. Store answers as `goalCheckIns`,
      per goal its latest answer: the reviewed week (local date), the choice, the goal
      swapped to if any, and the day or week it starts. The summary lists the goals to
      review: picked goals tracked that week, plus a goal swapped away in this week's
      check-in, each with its kept days, target and answer if given. Choices: keep, harder
      (+1 day), easier (−1 day), swap. The current full target comes from `fullTarget`;
      bounds are 1 and the days the plan allows that week, and a choice out of bounds is
      not offered. A new target starts this week, unless this week already meets the old
      or the new target, in which case it starts next Monday: no milestone may be added
      to or removed from a day already told. A swap starts today, and is not
      offered when all goals are picked (never, with 5 goals and 3 picks). Goals and
      their targets: `setGoalTarget`, `swapGoal`. First store target changes by local
      week-start date (YYYY-MM-DD) as `goalSpans` does, not by timestamp, which a time
      zone change shifts; nothing in the UI has written a `goalTargets` change yet.
      done when:
  - tests: harder and easier move the target by one day; each is not offered at its
    bound (including focus with its workdays); keep changes nothing but is stored;
    swap replaces the goal; a goal is offered once per week and again the next week;
    nothing is offered for a partial, settling-in or fully-away week; a change starts
    next week when this week is already met under either target
  - `pnpm check` exits 0
    branch: plan/john-goals/t6b-choices · base: plan/john-goals/t6a-spans · PR: https://github.com/msobczyk-x/john-app/pull/8
    evidence:
  - rule and store tests → pass → `pnpm exec jest goals app-store` covers each case
    above, plus a goal swapped away in a check-in not coming straight back
  - scratch probe → pass → store and story together: 0 milestones changed by ~2,800
    random answers, in Warsaw and in Auckland time
  - `pnpm check` → pass → exit 0, 300 tests
  - review: 3 findings fixed (a goal swapped back in was reviewed at once; a goal
    swapped away was offered on the other cards; starting the goals over kept the
    old targets)

- [x] T6c: Show the check-in in the weekly summary — covers R7 (UI), R9
      kind: behavior
      size: ~280 lines · files: src/app/reflection.tsx, a new component under
      src/features/life/, src/features/life/copy.ts, src/features/onboarding/GoalChips.tsx,
      docs/test-gates.md
      review: the check-in card's states (asking, answered, swapping) and tap handling
      inside the story pager
      context: the weekly summary is `src/app/reflection.tsx`, a horizontal story whose
      cards are wrapped in a Pressable that pages on tap; buttons inside a card must not
      page, and VoiceOver must reach them. Add one card per goal tracked that week,
      before the end card: kept days against that week's target, then John's question
      with the offered choices, then his short reply once answered, saying when a change
      starts if that is next Monday. Swap opens the onboarding goal chips limited to
      the goals in the review's swap offers. The data is `useLife().goalReviews`
      (`src/domain/life/check-in.ts`); the store action is `answerCheckIn(goal, offer)`
      with one of the review's offers as is. An answered goal shows its result, not the question. Copy is in
      John's voice and never blames. Reuse `GOAL_DAYS`, `plural`, `Button`. The cards
      have dark backgrounds in both themes.
      done when:
  - simulator with demo history: the weekly summary shows each goal's kept days; "a
    bit harder" changes the Home card's target; "swap" opens the goal chips and Home
    shows the new goal; after reopening the summary and after restarting the app the
    choices are still there and the question is not asked again
  - `describe` shows the goal, its result and each choice as a labelled button
  - `argent e2e run qa-onboarding-first-run --platform ios` passes twice in a row
  - docs/test-gates.md Gate F has every box ticked with evidence
  - `pnpm check` exits 0
    branch: plan/john-goals/t6c-checkin · base: plan/john-goals/t6b-choices · PR: https://github.com/msobczyk-x/john-app/pull/9
    evidence:
  - check-in → pass → argent on iPhone 17 (iOS 26.5), demo history: kept days per
    goal; "A bit harder" moved Home from 5 to 6 nights, "Ease off" to 4; a swap put
    the new goal on Home; all kept after a restart, and no goal is asked twice;
    `docs/qa/goals-checkin.png`
  - `describe` → pass → "Sleep better. 4 nights kept. We aimed for 3 in a short
    week." and each choice as a button
  - onboarding e2e → pass → twice in a row, 45 of 45 steps (needs argent 0.39.0;
    0.32.0 rejects the file)
  - Gate F → pass → every box ticked, cited files exist
  - `pnpm check` → pass → exit 0, 303 tests
  - review: taps between buttons turned the page; the largest text size could not
    scroll to the choices and clipped a chip. All fixed and checked again
  - unverified: VoiceOver itself; "We start on Monday" on a device (tests only)

- [x] T7: Offer a swap only to goals John's day has time for — covers R7
  - kind: behavior
  - size: ~35 lines · files: src/domain/life/goals.ts, src/domain/life/check-in.ts,
    src/domain/**tests**/goals.test.ts
  - review: which goals the swap picker lists
  - context: found in the T6c review. With the hobby block removed, a swap to "More
    hobby time" gave a goal that could not be reviewed or swapped out again.
  - done when:
    - test: without a hobby block, more hobby time is not a swap offer
    - `pnpm check` exits 0
  - branch: plan/john-goals/t7-swap-no-time · base: plan/john-goals/t6c-checkin · PR: https://github.com/msobczyk-x/john-app/pull/10
  - evidence:
    - `pnpm check` → pass → exit 0, 304 tests, the new case included
