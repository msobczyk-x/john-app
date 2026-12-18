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

- [ ] T4: John's voice and goal milestone events — covers R5
      done when:
  - story tests: goal moments only for the chosen goals, deterministic picks,
    `goal` milestone event once per milestone, payday card line
  - simulator: Diary and payday card show a goal line with demo history
  - `pnpm check` exits 0
    branch: plan/john-goals/t4-voice · base: plan/john-goals/t3-journey · PR: —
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

- [ ] T5: Room touches and album photos for milestones — covers R6
      done when:
  - room and album tests: each goal's milestones add its room touch and photo,
    locked placeholders before
  - `pnpm room <dir>` renders previews with the touches; simulator shows the
    room and the album with demo history
  - `pnpm check` exits 0
    branch: plan/john-goals/t5-room · base: plan/john-goals/t4-voice · PR: —
    evidence:

- [ ] T6: Weekly check-in — covers R7, R9 (Gate F ticked)
      done when:
  - tests: target moves by one day within bounds, swap replaces a goal, each
    choice is stored, and the check-in is offered once per week
  - simulator: the weekly summary shows each goal, and "make it a bit harder" changes
    the Home card target; "swap" opens the goal chips
  - Gate F ticked with evidence; `pnpm check` exits 0
    branch: plan/john-goals/t6-checkin · base: plan/john-goals/t5-room · PR: —
    evidence:
