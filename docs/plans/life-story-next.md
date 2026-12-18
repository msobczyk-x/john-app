# Finish stage E, close the B/C simulator gates, and grow John's world

Source: user interview (2026-12-18), docs/plan.md stage E open decisions,
docs/test-gates.md Gates B and C.

The repo has no git remote, so each task ends in commits on its own stacked
local branch; push and PR are recorded as impossible.

## Requirements

- R1: `pnpm check` is green on a clean checkout and with the local
  `.claude/settings.local.json` present — accepted when: `pnpm check` exits 0.
- R2: Stage E has a gate — accepted when: docs/test-gates.md has a Gate E whose
  boxes are ticked only with evidence.
- R3: The friend visits only after 3 glowing days in a row — accepted when: a
  test shows no friend after 2 glowing days and the friend on the 3rd, and the
  visitor event fires on that 3rd day.
- R4: The week settling-in ends has a reachable wish — accepted when: a test
  shows a wish whose target shrinks to the days left (at least 1) and that it
  can come true that week; Home shows the card that week.
- R5: Gate B screenshot diffs — accepted when: baseline PNGs of the coffee,
  working, hobby and sleeping states in light and dark exist and
  `screenshot-diff` against a fresh capture reports a match.
- R6: Gate B performance — accepted when: an argent profile of Home with the
  animated room reports 60 fps or better (no frame drops attributable to the
  room) and the numbers are written in the gate.
- R7: Gate C onboarding e2e — accepted when: an `argent-qa-e2e` test of the
  onboarding flow is committed and passes twice in a row.
- R8: Gate C widget — accepted when: the home-screen widget on the simulator
  shows John's current activity, captured in a screenshot.
- R9: Seasons and holidays — accepted when: diary moments and room touches
  follow the calendar (winter snow on the window, a December tree, spring
  blossom, summer sun, autumn leaves; a "100 days with John" style milestone),
  derived from the date, covered by tests, and visible on the simulator.
- R10: Weekly recap moments — accepted when: the weekly summary story shows the
  week's best moments, the wish outcome and any promotion or mastery from the
  event stream; covered by tests and visible on the simulator.
- R11: More shop and hobbies — accepted when: about 10 new furniture items with
  sprites are buyable and render in the room, and a new hobby (gardening) can
  be bought with Life Points, scheduled, levelled, drawn and named on the
  shield; covered by tests and visible on the simulator.
- R12: John's photo album — accepted when: a screen collects a pixel snapshot
  for each visitor arrival, promotion and mastered level, derived from the
  event stream, with locked placeholders for ones not yet earned; covered by
  tests and visible on the simulator.
- R13: Launch shows only the stored history — accepted when: from a cold launch,
  Home never paints numbers other than the stored ones (no flash of another streak or
  balance); covered by a check that captures the first seconds after launch.
- R14: The weekly story reads well with VoiceOver — accepted when: each story card's
  text is announced as its content, and the tap-to-advance control is a separate
  "Next" element.

## Tasks

- [x] T1: Make `pnpm check` green and add Gate E — covers R1, R2
      done when:
  - `pnpm check` exits 0
  - docs/test-gates.md has a Gate E listing stage E's automated and simulator
    checks, ticked with evidence from the stage E work
    branch: plan/life-story-next/t1-gate-e · base: main · PR: none, no git remote
    (commits 6b6a00d, 71876f5)
    evidence:
  - `pnpm check` exits 0 → pass → `pnpm check; echo $?` → `0` (lint, format,
    typecheck, 179 tests), re-verified after review and simplify; the fix is
    `.claude/settings.local.json` in the repo `.gitignore`, which Prettier
    reads, so it holds on every clone
  - Gate E in docs/test-gates.md → pass → covered by the `pnpm check` format
    step above; each box cites the test file or the simulator check from
    stage E

- [x] T2: Friend visits after 3 glowing days in a row — covers R3
      done when:
  - `pnpm exec jest src/domain/__tests__/room.test.ts` passes with the new
    cases (2 days: no friend; 3rd day: friend and the visitor event)
  - simulator: Home room still shows the friend with the demo history
    branch: plan/life-story-next/t2-friend · base: plan/life-story-next/t1-gate-e · PR: none, no
    git remote (commits 2bef0b3, 00ab8b8)
    evidence:
  - room.test.ts new cases → pass → `pnpm exec jest
src/domain/__tests__/room.test.ts` → 16 passed after review and simplify (incl. a day off pausing the run;
    each new case fails against the old behaviour); with the threshold set
    back to 1, 2 fail (the test catches the old rule); full suite 179 passed
  - simulator Home still shows the friend → pass → `await-ui-element` text on
    the room image: "… A friend is visiting. …" (demo history glowing 28 days)

- [x] T3: A scaled first wish in the week settling-in ends — covers R4
      done when:
  - `pnpm exec jest src/domain/__tests__/wishes.test.ts` passes with the new
    cases (target scales to days left, at least 1; it can come true; full
    weeks unchanged)
  - simulator: after onboarding with a settling-in week ending mid-week, Home
    shows the wish card (set up via the dev demo or a seeded history)
    branch: plan/life-story-next/t3-first-wish · base: plan/life-story-next/t2-friend · PR: none,
    no git remote (commits 19d3718, 428b1ed)
    evidence:
  - wishes.test.ts new cases → pass → `pnpm exec jest
src/domain/__tests__/wishes.test.ts` → 13 passed (all-settling week has no
    wish; the week settling ends asks for round(target × days left / 7), at
    least 1, and comes true; a Sunday-only week asks for 1; full weeks
    unchanged); 2 fail against the old rule; `pnpm check` exit 0, 183 tests
  - simulator wish card in the week settling ends → pass → settling start set
    to Thu Dec 10 via debugger-evaluate (restored afterwards); Home shows
    "Have 2 good days … 1 of 2 · +60 Life Points" (target 3 scaled to 4 days); re-checked after review and simplify (same text); the test now pins the
    concrete target (good-days, 3 → 2) instead of re-deriving the formula

- [x] T4: Gate B screenshot diffs of the 4 activity states in light and dark — covers R5
      done when:
  - baseline PNGs for coffee, working, hobby, sleeping × light, dark are saved
    under docs/qa/baselines/
  - `screenshot-diff` of a fresh capture against each baseline reports a match
  - Gate B box ticked with the paths
    branch: plan/life-story-next/t4-screenshot-diffs · base: plan/life-story-next/t3-first-wish · PR: none,
    no git remote (commits 232aec9, bafa51f)
    evidence:
  - 8 baselines saved → pass → argent `screenshot` scale 1, iPhone 17 Pro, Reduce
    Motion on, clock pinned to 07:30/11:00/18:00/23:00 → docs/qa/baselines/home-{coffee,
    working,hobby,sleeping}-{light,dark}.png, 1206 × 2622
  - fresh capture vs each baseline → pass → argent `screenshot-diff` captureCurrent →
    all 8 "unchanged, pixel_mismatch 0%"
  - Gate B box ticked → pass → docs/test-gates.md links docs/qa/baselines and the recipe
    in docs/qa/README.md
  - open finding (not fixed here): once, moving the pinned clock from 18:00 to 23:00
    changed the title to "John is asleep" while the room kept the reading picture until a
    scroll. Five later state changes redrew at once, so it is intermittent; worth a look
    in T5 (room performance)
  - review and simplify skipped: the diff holds only PNGs and docs, no code

- [x] T5: Gate B room performance — covers R6
      done when:
  - argent profiler run on Home for at least 10 s with the room animating
    reports the frame rate; numbers and limiting factor written into Gate B
  - if below 60 fps, the cause is fixed and the run repeated
    branch: plan/life-story-next/t5-room-fps · base: plan/life-story-next/t4-screenshot-diffs · PR: none,
    no git remote (commits c01b7f9, c4b6aa2)
    evidence:
  - profile before → fail → argent native profiler (Time Profiler, 10 s) +
    requestAnimationFrame counter on Home, room animating → JS 58.3 fps, 22 frames
    > 20 ms, worst 43 ms; JS thread 1,675 ms sampled (41.7%, red)
  - limiting factor → found → same counter with Reduce Motion (room frozen) →
    60.0 fps, 0 long frames: the 700 ms sprite step re-rendering RoomScene in React
  - fix → useFrameLoop returns a shared value stepped by useFrameCallback on the UI
    thread; the canvas redraws only when the step changes
  - profile after → pass → JS 60.0 fps, 0 frames > 20 ms, worst 17 ms; JS thread no
    longer a hotspot; main thread hotspots yellow only (worklets flush, Metal encode,
    which includes the streak flame redrawing every frame by design)
  - room still animates → pass → six captures 0.3 s apart alternate between two room
    hashes
  - Reduce Motion holds frame 0 → pass → `screenshot-diff` vs home-working-light and
    home-sleeping-light (jump from 11:00 to 23:00 without scrolling) → 0% each; this
    also covers the T4 stale-picture finding for that path
  - Gate B box ticked with the numbers; `pnpm check` exit 0, jest 183 passed
  - simplify: the frame callback now runs only when the scene can animate (not under
    Reduce Motion, not for one-frame scenes); re-verified after it → JS 60.0 fps, 0
    long frames, room hashes alternate, home-hobby-light 0% under Reduce Motion
  - review: `/code-review` low found nothing
  - open finding for the final report: right after launch Home paints a different
    history for about a second (35-day streak, 24,443 money) before settling on the
    stored one (28-day, 31,647); a screenshot taken in that second looks like the data
    changed

- [x] T6: Gate C onboarding e2e test — covers R7
      done when:
  - an `argent-qa-e2e` YAML for welcome → goal → meet John → permissions →
    apps picker → your day → Home is committed
  - it passes twice in a row via `e2e-execute`
  - Gate C box ticked
    branch: plan/life-story-next/t6-onboarding-e2e · base: plan/life-story-next/t5-room-fps · PR: none, no git remote (commit e5ebc75)
    evidence:
  - YAML committed → pass → `.argent/e2e/qa-onboarding-first-run.yaml`
    → 52 steps: launch, dev Reset app, then every onboarding step gated by
    a destination text plus `idle`; ends asserting "Settling in · day 1 of 7"
    and "Money: 0" on Home
  - passes twice in a row → pass → `stop-all-simulator-servers` scoped to the
    simulator, then `e2e-execute` ×2 with the unchanged, prettier-formatted
    file → 41/41 passed (25.4 s), 41/41 passed (23.1 s)
  - Gate C box ticked → pass → docs/test-gates.md
  - accepted dependencies: dev build (Reset app lives in the dev-only Day
    section); Screen Time already authorized, so the permissions step does
    not prompt. The system app picker is not in the runner's tree, so its two
    taps (Social checkbox, Done) stay as points with accessibility-tree waits
    around them. `idle` warns of a small moving region on Home, Day, Welcome
    and Meet John: the animated pixel art, not loading.
  - the run resets the app; the simulator's own data was backed up first and
    restored after (Home back to the 28-day streak, 31,647 money)

- [x] T7: Gate C widget shows John's activity — covers R8
      done when:
  - the widget is added to the simulator home screen and a screenshot shows
    John's current activity image matching Home
  - Gate C box ticked with the screenshot path
    branch: plan/life-story-next/t7-widget · base: plan/life-story-next/t6-onboarding-e2e · PR: none, no git remote (commit 0201392)
    evidence:
  - widget on the simulator home screen matches Home → pass → argent
    `describe` + full-resolution `screenshot` at 16:20 →
    `docs/qa/widget-working.png`; the widget reads "John is working",
    "Work · until 17:00", flame 28, money 31,647, with John's desk frame;
    Home at the same minute read "John is working", 28-day streak, 31,647
  - Gate C box ticked → pass → docs/test-gates.md
  - no code change: the widget (`src/widgets/`) already sends one timeline
    entry per block boundary; the timeline switching to another activity
    while the app is closed is not shown here (it needs the real clock to
    cross 17:00)

- [x] T8: Seasons and holidays — covers R9
      done when:
  - `pnpm exec jest` passes with tests for season by date (both hemispheres
    out of scope: northern only, noted), seasonal moments, and the days-with-
    John milestones
  - `pnpm room <dir>` renders each season's room touch; reviewed by eye
  - simulator: Home shows the December touch today (2026-12-18)
    branch: plan/life-story-next/t8-seasons · base: plan/life-story-next/t7-widget · PR: none, no git remote (commit 11deb34)
    evidence:
  - jest → pass → `pnpm exec jest` → 211 passed (183 before). New:
    `calendar.test.ts` (season boundaries, northern only; December tree;
    Christmas Eve to Boxing Day and New Year; day-with-John across clock
    changes), story tests (first day of a new season once and never on
    John's first day, Christmas lines on 24 to 26 Dec, 30 and 100 days with
    John with the number filled in), room tests (each season paints only the
    window glass, no summer sun at night, the tree stands on the side the
    friend is not, the room label names the tree)
  - `pnpm room <dir>` → pass, reviewed by eye → 19 rooms: snow on the frame
    and panes, pink blossom, a sun in the free pane (none at night), falling
    leaves; the tree stands in the foreground beside John, and moves right
    when the friend stands left, so no visitor is hidden
  - simulator, Home on 2026-12-18 → pass → the room shows the tree and the
    snowy window; its label ends "A Christmas tree stands in the corner."
  - Gate B baselines re-shot, because the December touches change all eight →
    `screenshot-diff` of the old coffee-light baseline against the new Home
    changed only the tree and the window (0.96 %, no text changes); the
    eight new baselines then reproduce at 0 % (checked on sleeping-dark after
    the dev client's "Refreshing…" banner went away)
  - `pnpm check` → pass (lint flagged `night` missing from the room memo;
    fixed, so the summer sun redraws at nightfall)
  - `/code-review` (low) → no findings; simplify (inline, small diff) hoisted
    the snowflake set out of the per-cell callback; re-verified: `pnpm check`
    exit 0, 211 tests, winter render byte-identical

- [x] T9: Weekly recap moments — covers R10
      done when:
  - `pnpm exec jest src/domain/__tests__/reflection.test.ts` passes with the
    recap built from the week's events (best moments, wish, promotion/mastery)
  - simulator: the weekly review story shows those pages
    branch: plan/life-story-next/t9-weekly-recap · base: plan/life-story-next/t8-seasons · PR: none, no git remote (commit 440a7f7)
    evidence:
  - recap tests → pass → `pnpm exec jest src/domain/__tests__/reflection.test.ts`
    → 6 passed; `weekRecap` keeps the rarest moments (by `MOMENTS` order,
    never `everyday` or `gentle`), one a day, at most 3, oldest first, only
    from the week's days; carries the week's promotions, hobby levels and the
    wish status (done or how far it got). Moment events now carry their
    `key`, so nothing parses ids. Full suite: 214 passed
  - simulator → pass → `screentimeblock://reflection` on 2026-12-18 (last
    week, 7 to 13 Dec): 8 segments instead of 5. "John's week" shows Monday,
    Tuesday and Saturday moments, Saturday being the T8 "Day 30" line; "His
    wish": "I want to finish a book this week." "It came true. +60 Life
    Points"; "Moving up": "Promoted to Associate! +10% pay"; the closing
    card follows
  - each card only shows when it has something to say (no moments, no wish
    while settling in, no promotion or new level → no card)
  - `pnpm check` → pass
  - seen, out of scope: the first card read "0 min, 100% less than before you
    started" for that week on this simulator's history; it predates T9
  - `/code-review` (low) → one finding: moments stored without a `key` would
    rank as the rarest kind. The story is never stored (`useLife` rebuilds it
    from history; only a seen-day cursor persists), so it cannot happen, but
    unknown kinds now rank last at no cost. Simplify (inline): nothing to cut.
    Re-verified: `pnpm check` exit 0, 214 tests

- [x] T10: More shop items and the gardening hobby — covers R11
      done when:
  - `pnpm exec jest` passes with catalog, purchase, scheduling, mastery and
    shield-copy tests for the new items and gardening
  - `pnpm room <dir>` renders the new items and the gardening scene; reviewed
  - simulator: buy one new item and gardening, and both show in the room and
    the Day editor
    branch: plan/life-story-next/t10-shop-hobby · base: plan/life-story-next/t9-weekly-recap · PR: none, no git remote (commit 390df87)
    evidence:
  - jest → pass → `pnpm exec jest` → 222 passed (214 before): catalog (30 items, each
    drawn and slotted), purchase (piano lands in its slot; gardening bought for 120 LP),
    scheduling (`activityAt` returns gardening in a gardening block), mastery (6 h →
    level 1), shield copy ("John is tending his plants." / "Let him garden")
  - room render → pass → `pnpm room <dir>` → 21 rooms; gardening-new-items and
    working-new-items-alt show all 10 new pieces, the gardening scene and the seedling
    prop; reviewed by eye
  - simulator → pass → bought Gardening (1,830 → 1,710 LP) and Cactus (31,647 → 31,147);
    the cactus stands in the room; the Day editor lists Gardening as owned and draws
    John watering a pot; after saving the hobby block and pinning 18:00, Home reads
    "John is gardening · Hobby · until 21:00", and the room shows the scene and the cactus.
    Hobby props still appear only at mastery level 2, as before. The real data was
    restored afterwards (31,647 / 1,830)
  - `pnpm check` → pass → exit 0
  - review → `/code-review low`: one finding (unknown palette keys in new sprites), a
    false positive — all keys exist; the catalog test now checks each furniture sprite
    against the palette. Own review found the shield art cache: `ART_VERSION` bumped to 3
    so installed apps write `john/gardening.png`
  - simplify → by hand: the shop drops its copy of the hobby list for `HOBBIES` +
    `HOBBY_LABEL`. Skipped: `SLOT_ITEMS` in room.ts mirrors the catalog slots (predates
    this task)
  - re-verify → pass → jest 222 passed, `pnpm check` exit 0

- [x] T11: John's photo album — covers R12
      done when:
  - `pnpm exec jest` passes with tests for album entries derived from events
    (earned shown with day, unearned locked, stable order)
  - simulator: the album screen opens from Progress and shows earned
    snapshots and locked ones
    branch: plan/life-story-next/t11-album · base: plan/life-story-next/t10-shop-hobby · PR: none, no git remote (commit 2d03110)
    evidence:
  - jest → pass → `pnpm exec jest` → 226 passed; `album.test.ts`: earned pages carry the
    day of their event and the rest are locked; 28 pages (3 visitors, 5 promotions,
    5 hobbies × 4 levels) in a fixed order whatever the event order; a repeat keeps the
    first day; each photo pictures that day's room (activity, visitor, desk, prop,
    season, December tree)
  - simulator → pass → Progress → "John's album" opens the album modal: "7 of 28
    photos", cat/friend (Nov 22), bird (Nov 20), Junior (Nov 26), Associate (Dec 10, tree),
    Reading Hobbyist and Regular as room snapshots with captions and days; Senior, Lead and
    Director locked ("Promoted to Senior. Not yet")
  - `pnpm check` → pass → exit 0
  - review → `/code-review low`: no findings
  - simplify → by hand: a redundant test assertion dropped; Progress links share one
    spaced group. Tried and reverted: reusing `promotionCopy` for captions put
    "Promoted to Senior!" on locked pages
  - re-verify → pass → jest 226 passed, `pnpm check` exit 0, album re-opened on the
    simulator

- [x] T12: No flash of another history at launch — covers R13
      done when:
  - root cause traced to the first place Home reads data that is not the stored
    history, and fixed there (not hidden behind a delay)
  - simulator: 5 cold launches, screenshots every ~0.2 s for the first 3 s, show only
    28-day / 31,647 (or a neutral loading state), never other numbers
  - `pnpm exec jest` and `pnpm check` pass; light baselines still diff ≤ 1%
    branch: plan/life-story-next/t12-launch-flash · base: plan/life-story-next/t11-album · PR: none, no git remote (commit 109bc6d)
    evidence:
  - root cause → found → `computeProgress` with empty history (what `useHistory`
    returns before SQLite answers) gives a 35-day streak, the flashed number: empty
    history reads as days without screen time. A log showed Home rendering 24,443 /
    1,397 LP, then 31,647 / 1,830 once the queries landed
  - first fix (hold the native splash with `preventAutoHideAsync` until the queries
    are fetched) → fail → the dev build still painted 35 / 24,443: the splash was hidden
    before our `hide()` (Expo Router handles the splash too)
  - fix → the root layout renders a splash-styled view instead of the navigator until
    `useLaunchReady` (progress history, today's history and purchases fetched); it
    latches once true so finishing onboarding or midnight never unmounts the app
  - simulator → pass → 5 cold launches, then 2 more after the latch, recorded and cut
    to 5 fps contact sheets: every Home frame shows 28 / 31,647 / 1,830, never other
    numbers (before: 35 / 24,443 / 1,397 for ~0.4 s)
  - `pnpm exec jest` → 226 passed; `pnpm check` → exit 0
  - home-working-light diff → 0.01% (streak flame); onboarding e2e → 41/41 twice (before
    and after the latch), app data restored after
  - review → `/code-review low`: one finding (latch could fire before an async store
    hydration), a false positive — app-store hydrates synchronously via
    `Storage.getItemSync` before the first render
  - simplify → by hand: nothing to remove; the native splash hold stays so release
    builds keep the native splash rather than the JS stand-in
  - re-verify → pass → jest 226 passed, `pnpm check` exit 0, the latched build launched
    twice without a flash, e2e 41/41

## Final verification (2026-12-18, top branch `plan/life-story-next/t11-album`)

Every task's checks, run again together:

- jest → pass → `pnpm exec jest` → 21 suites, 226 tests passed
- `pnpm check` → pass → exit 0
- room render → pass → `pnpm room` → 21 rooms, reviewed
- Gate B diffs → pass → Home vs the light baselines at 07:30, 11:00, 18:00, 23:00:
  0.05%, 0.56%, 0.01%, 0.26%, with no text changes; only animation frames (blink,
  Z's, streak flame) and the dev Tools button differ
- Gate B performance → pass → frame counter on Home, room animating, 10 s → 60.0 fps,
  0 frames > 20 ms, worst 17 ms (same as T5)
- Gate C onboarding → pass → fresh services, then `e2e-execute qa-onboarding-first-run`
  twice → 41/41 (24.6 s) and 41/41 (22.8 s); app data restored afterwards
- Gate C widget (T7), friend rule (T2), first wish (T3) → covered by the jest run
  above and the T7 screenshot; not re-shot

| Req | Task | Evidence now                                                      | Status |
| --- | ---- | ----------------------------------------------------------------- | ------ |
| R1  | T1   | `pnpm check` exit 0                                               | done   |
| R2  | T1   | Gate E in docs/test-gates.md                                      | done   |
| R3  | T2   | jest (friend after 3 glowing days)                                | done   |
| R4  | T3   | jest (scaled first wish)                                          | done   |
| R5  | T4   | four light diffs ≤ 0.56%, no text changes                         | done   |
| R6  | T5   | 60.0 fps, 0 long frames                                           | done   |
| R7  | T6   | e2e 41/41 twice                                                   | done   |
| R8  | T7   | docs/qa/widget-working.png (not re-shot)                          | done   |
| R9  | T8   | jest calendar + room tests; rooms rendered                        | done   |
| R10 | T9   | jest weekRecap tests                                              | done   |
| R11 | T10  | jest catalog/purchase/schedule/mastery/shield; simulator purchase | done   |
| R12 | T11  | jest album tests; simulator album                                 | done   |

## Parked

The user chose to build only T12 for now (2026-12-18).

- T13: Story cards announced by content — covers R14
  done when:
  - `describe` on the weekly story lists each card's text as its own element and one
    "Next" control, on every card including John's week, His wish and Moving up
  - tapping still advances the story; the onboarding e2e still passes twice
  - `pnpm check` passes
    branch: plan/life-story-next/t13-story-a11y · base: plan/life-story-next/t12-launch-flash · PR: —
    evidence:
