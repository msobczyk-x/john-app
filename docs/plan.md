# john. — master plan

The product concept is in [concept.md](concept.md). This file is the engineering
plan: what exists, what changes, and the roadmap. Decisions are recorded as ADRs
in [adr/](adr/README.md). A roadmap stage counts as done only when its gate in
[test-gates.md](test-gates.md) passes.

## 1. Status and context

The app was first built as a screen-time blocker with a gamified Skia companion:
XP and levels, streaks, a health score that wilted, a garden, challenges and
achievements. That work is committed:

| Phase             | Commits            | Result                                                                 |
| ----------------- | ------------------ | ---------------------------------------------------------------------- |
| 0 — Spikes        | `4fa176d..fc3ed23` | `expo-screen-time` and Skia proven on iOS simulator and Android        |
| 1 — MVP blocker   | `eef94fa..21b88aa` | Domain, SQLite, native sync, onboarding, Today, Limits, unlock flow    |
| 2 — Gamification  | `c166043..833400e` | XP, levels, streaks, challenges, Progress tab, celebrations            |
| Backend interface | `bd47d2f`          | All storage behind `backend()` (SQLite adapter, Supabase-ready)        |
| 4 — Polish        | `fc1b3af..4454f94` | Widget, weekly reflection, restyle, store notes, Android a11y detector |
| 3 — Social        | —                  | Deferred                                                               |

**john. pivot progress** (see [test-gates.md](test-gates.md) for what is verified):

| Stage            | Commits            | State                                                                                                                |
| ---------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| A — Tech PoC     | `a3e3835`          | Code done; physical-iPhone checks and the Family Controls request are open                                           |
| B — Core game    | `24987c5..50405ac` | Built and checked on the simulator; screenshot diffs and profiling are open                                          |
| C — Habit engine | `ecb6ada..b790f0f` | Built, incl. vacation mode; a recorded onboarding e2e test is open                                                   |
| D — Validation   | `bfe8ff8..`        | Tooling ready (metrics, share, eas.json, docs/testflight.md); needs paid team                                        |
| E — Life story   | `b866b6e..ea0b34c` | E.1–E.4 built (event stream and diary, weekly wish, career and hobby mastery, the room) and checked on the simulator |

**The concept changes** ([ADR 0004](adr/0004-pivot-to-john-life-sim.md)): the
companion becomes **John**, a pixel-art person whose day follows the user's
schedule. The blocking engine, sync, storage and UI kit stay. The companion art,
the health model and XP give way to a life simulation with an economy.

Decisions at a glance:

- Native layer: `expo-screen-time`, no custom native modules except small patches ([ADR 0001](adr/0001-expo-screen-time-native-layer.md)).
- Rendering: Skia + Reanimated on the UI thread ([ADR 0002](adr/0002-skia-reanimated-rendering.md)).
- Storage: local-first behind `backend()` ([ADR 0003](adr/0003-local-first-backend-interface.md)).
- Product: john., the life simulator ([ADR 0004](adr/0004-pivot-to-john-life-sim.md)).
- Art: cozy pixel art drawn in Skia ([ADR 0005](adr/0005-cozy-pixel-art-in-skia.md)).
- Platforms: iOS-only MVP, Android parked ([ADR 0006](adr/0006-ios-only-mvp-android-parked.md)).
- Economy: earnings derived from history, purchases in a ledger, no punishment ([ADR 0007](adr/0007-economy-derived-earnings-purchase-ledger.md)).
- Story: everything that happens to John is one derived event stream ([ADR 0008](adr/0008-life-event-stream.md)).
- Goals: 1–3 shared goals counted in kept days, cosmetic milestones ([ADR 0010](adr/0010-shared-goals.md)).

## 2. Product core

**John lives when you live.** The user sets the day once, and John's activity at
any moment comes from that schedule and the clock.

Default day: 07–09 Morning, 09–17 Work (distractions blocked), 17–21 Hobby
(free-time limit), 22–07 Sleep (night restrictions). Customizable per weekday,
with breaks, shift work and a vacation mode that pauses blocking without
breaking streaks.

The user opens the app about once a day to see what John earned and did, and
maybe buy something. Nothing rewards time spent in the app.

## 3. iOS capabilities and constraints

`expo-screen-time` covers the native side. The API we use:

| Need                  | API                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| Permissions           | `useScreenTimePermissions`, `requestScreenTimePermissionsAsync`                                   |
| Distraction list      | `<ActivityPicker selectionId=…>`, `getSelectionMetadata`, `<TokenLabel>`                          |
| Day blocks and limits | `startMonitoring(MonitoringConfiguration)` with intervals and threshold events, `stopMonitoring`  |
| Block and unblock     | `blockSelection`, `unblockAll`, `isBlocked`                                                       |
| Friction unlock       | `temporaryUnlock(seconds)`, `getRemainingUnlockSeconds`, `relock`                                 |
| Shield look           | `setShieldConfigForActivity` (title, subtitle, buttons, colors, icon)                             |
| Shield buttons        | `setShieldActions`: `'close'` / `{ type: 'openApp' }` (deep-links into the unlock flow)           |
| Economy signals       | `getMonitorEvents`, `drainShieldInteractions()` (close = urge resisted, openApp = unlock request) |
| Usage charts          | `<DeviceActivityReport>` + `setReportTemplate` (native-rendered, sandboxed)                       |

Constraints that shape the design:

- **Usage minutes never reach JS.** `DeviceActivityReport` data stays in its
  extension, and the EU direct activity API needs an extra entitlement and is
  not global. The economy runs on completed schedule blocks, threshold events,
  shield interactions, unlocks and limits kept. Distractive usage is estimated
  from threshold buckets (`src/domain/usage/usage.ts`).
- **At most 19 monitored activities.** Each day block with blocking uses one
  activity per weekday pattern, plus one for the free-time daily limit.
  `src/domain/groups/activities.ts` validates the budget before `startMonitoring`.
- **The shield is a system screen.** It shows a static image, text, colors and
  two buttons. No animation.
- **The shield icon is SF Symbol only today.** The library's
  `ShieldConfigurationExtension.swift` builds the icon with
  `UIImage(systemName:)`. Showing John needs a `pnpm patch` that falls back to
  an image read from the App Group container (the app writes John's current
  activity PNG there). This is the first spike in stage A.
- **iOS events fire on the first device use after a boundary.** Earnings and
  summaries are computed lazily when the app comes to the foreground.
- **An adult can always remove the block.** Friction, not prevention.
- **Testing:** Screen Time enforcement needs a physical iPhone. The Family
  Controls distribution entitlement needs a paid Apple team, for the app and
  all 4 extensions.

## 4. Domain model

Pure TypeScript in `src/domain/`, no React Native imports, unit tested.

### From groups to a day

`AppGroup` (`src/domain/groups/types.ts`) is replaced by:

- **Distraction list:** one picker selection, the basis of Distractive Screen
  Time, with a free-time daily limit.
- **Day schedule:** life blocks
  `{ id, kind: 'morning' | 'work' | 'hobby' | 'sleep' | 'break', start, end, weekdays?, blocksDistractions, hobby? }`.
  Overnight blocks (Sleep) wrap past midnight. Monitoring intervals are still
  built by `activities.ts`.

Friction modes (Soft, Medium, Hard) are set once on the distraction list.
Medium no longer costs XP; every unlock lowers today's bonus instead. In code
the distraction list is still an `AppGroup` (the first one), and
`monitoredGroups` adds the blocking day blocks as its schedules.

### New `src/domain/life/`

| File           | Responsibility                                                                       |
| -------------- | ------------------------------------------------------------------------------------ |
| `schedule.ts`  | Block model, validation, John's activity at time T (incl. the hobby he picks)        |
| `baseline.ts`  | Initial baseline (first 7 days), rolling 28-day baseline, personal goal, improvement |
| `economy.ts`   | Daily payout of Money and Life Points, multipliers, caps                             |
| `happiness.ts` | Happiness from the balance of work, hobby and sleep blocks kept                      |
| `shop.ts`      | Item catalog (about 20 for the MVP), prices, slots in the apartment                  |

### Payout

```
improvement     = max(0, (baseline − today) / baseline)       // distractive time
improvementMult = 1 + min(improvement, 0.5)                   // goal reached → 1.5
streakMult      = 1 + 0.01 × min(streak, 30)
money           = round(workedHours × 100 × (1 + raise) × improvementMult × streakMult)
```

`raise` is the career rank's raise, 0 for an intern
([ADR 0009](adr/0009-career-raise-in-base-pay.md)).

Worked example: improvement 50%, streak 7, 6 h worked gives ×1.5 × 1.07 =
×1.605 and **963 coins**. These numbers are a starting balance, tuned during
validation.

- Once the personal goal is reached, `improvementMult` stays at its maximum.
- Each unlock during a blocking block lowers that day's bonus part. Money
  already earned and items already bought are never removed.
- Life Points come from free-time limits kept and Hobby and Sleep blocks
  honored, with the same multipliers.

### What happens to the existing gamification

| Existing (`src/domain/gamification/`) | john.                                                  |
| ------------------------------------- | ------------------------------------------------------ |
| `summary.ts`, `progress.ts`           | Kept; `computeProgress` also derives earnings          |
| `streaks.ts` (+ freezes)              | Kept; the streak now feeds `streakMult`                |
| `companion.ts` health and wilting     | Retired; John never suffers                            |
| Garden plants                         | Retired; replaced by apartment items                   |
| `companion/mood.ts`                   | Replaced by Happiness                                  |
| `xp.ts`, `levels.ts`                  | Retired in stage E.2                                   |
| `achievements.ts`                     | Kept, reworded for John                                |
| `challenges.ts`                       | Retired in E.2; its week rotation lives on in the wish |
| `reflection.ts`                       | Becomes the weekly summary with Time Reclaimed         |

### Balance

The Money balance is derived: earnings from history through `computeProgress`,
minus an append-only **`purchases`** table added to the backend contract
(`src/backend/types.ts`, the SQLite and memory adapters, and the contract
tests). There is no stored balance to drift.

## 5. Art and rendering

- **Cozy pixel art** ([ADR 0005](adr/0005-cozy-pixel-art-in-skia.md)): a
  modular John sprite sheet (idle, coffee, work, guitar, read, workout, sleep)
  and room tiles and furniture on a grid.
- Drawn with a Skia atlas and nearest-neighbour sampling; Reanimated steps the
  frames on the UI thread. Target 60 fps, or 120 fps on ProMotion. Reduced
  Motion holds a single frame.
- Native iOS UI around the scene (`src/ui/theme.ts`, `src/ui/components/*`).
  The time-of-day sky (`src/ui/skia/companion/sky.ts`) is reused behind the
  window.
- Static exports of the same frames feed the shield and the widget.
- Retired: the vector rig (`src/ui/skia/companion/Companion.tsx`,
  `Accessories.tsx`, `Garden.tsx`) and `EggHatch`, replaced by a "move-in"
  onboarding scene.

## 6. Screens (expo-router, `src/app/`)

- **Onboarding:** welcome → meet John → permissions → distraction apps → your
  day → baseline week (monitoring only, no blocking).
- **Home:** John's room, his current activity, today's earnings so far.
- **Day:** the schedule editor (replaces Limits).
- **Shop / apartment:** buy and place items.
- **Progress:** baseline vs now, Time Reclaimed, streak, weekly summary.
- **Unlock** (`unlock/[groupId]`): Soft, Medium and Hard friction flows with
  John-centric copy.
- **Payday:** the first visit after a day ends shows what John earned for it
  (replaces level-up celebrations).

## 7. Shield

Copy per activity, with the block's end time as subtitle:

| John is… | Title                                   |
| -------- | --------------------------------------- |
| Working  | John is working. Let him finish.        |
| Reading  | John is getting to the good part.       |
| Guitar   | John is practicing his favorite song.   |
| Sleeping | John is sleeping. Time to rest?         |
| Training | John is getting stronger.               |
| Painting | John is working on something beautiful. |

Buttons: **"Let him work"** (`close`, logged as an urge resisted) and **"I need
access"** (`openApp`, opens the unlock flow).

## 8. Guardrails

- No grinding, no lootboxes, no rewards for opening the app.
- John never dies, never gets sick, never loses what he bought.
- Hobbies and rest are rewarded, not only work.
- Bonuses are capped, events are logged on device.
- In-game currency is never sold for real money.

## 9. Business model

Freemium (see [concept.md](concept.md#10-business-model)). Prices to test: 19.99
PLN/month, 119.99 PLN/year, 249.99 PLN lifetime. Paywall work starts after
validation.

## 10. Roadmap

### A. Tech PoC remainder — [gate](test-gates.md#gate-a--tech-poc)

- Shield image spike: patch `expo-screen-time` so the shield shows a PNG from
  the App Group container.
- Day schedule → monitoring intervals, proven on a physical iPhone.
- Request the Family Controls distribution entitlement (needs a paid team).
- Park Android: set `accessibilityEngine` to `false` in `app.json`.

### B. Core game — [gate](test-gates.md#gate-b--core-game)

- Pixel asset pipeline; John with 4 activity states; one apartment.
- `src/domain/life/*` (schedule, economy, happiness, shop) and the `purchases`
  table.
- Home, Day, Shop screens; per-activity shield copy and art.
- Display name "john." and a pixel icon in `app.json` (bundle IDs stay).

### C. Habit engine — [gate](test-gates.md#gate-c--habit-engine)

- New onboarding with the move-in scene.
- Initial, rolling and goal baselines; multipliers; streaks.
- Weekly summary (reuses `reflection.ts` and the story UI).
- Widget showing John's current activity.

### D. Validation — [gate](test-gates.md#gate-d--validation)

- TestFlight with 30–50 users for at least 4 weeks.
- Weekly Time Reclaimed, restriction retention at D7 and D30, time in app.
- The app is local-only, so metrics come from an opt-in in-app export or a
  survey. Adding analytics means updating the privacy labels first.

### E. Life story — [gate](test-gates.md#gate-e--life-story) · [ADR 0008](adr/0008-life-event-stream.md)

The shop runs out after 20 items. These give John a story and months of
progression without new Screen Time features. Each is a rule in the event
stream or a selector, and none rewards opening the app.

1. **Event stream and diary.** `lifeStory` with diary moments (short lines in
   John's voice picked from what the day held), achievements moved onto
   events, one `seenStoryDay` cursor, the payday card telling the day's story,
   and a Diary screen.
2. **Wish of the week.** John wants one thing each week ("keep the free-time
   limit 4 of 7 days"). Replaces `challenges.ts` with a rule and retires the
   unused XP, levels and challenges code. A fulfilled wish pays Life Points
   through `eventRewards`; a missed one costs nothing.
3. **Hobby mastery and career ladder.** Hobby hours on limit-kept days level
   each hobby. Work hours on calm days earn promotions, each a title and a
   capped raise (+5% a rank, +25% at most) pinned by a golden test. The raise
   is part of base pay, so unlocks never trim it
   ([ADR 0009](adr/0009-career-raise-in-base-pay.md)).
4. **The room tells the story.** Visitors (a cat on the sill during a 3-day
   streak, a friend when John is glowing), a desk that grows with his rank and
   hobby trophies. Cosmetic selectors over state; only a first arrival is an
   event. A bird comes the week a wish comes true. `pnpm room <dir>` renders
   preview PNGs of the room for a set of life states.

### F. Goals with John — [gate](test-gates.md#gate-f--goals-with-john) · [ADR 0010](adr/0010-shared-goals.md)

Plan: [plans/john-goals.md](plans/john-goals.md). Onboarding opens as a
conversation with John. The user picks 1–3 shared goals (scroll less, sleep
better, focus at work, more hobby time, be present), each counted in kept days
from stored history. John follows them on Home, in his diary and payday lines,
in the room and album at milestones, and in a weekly check-in that tunes or
swaps a goal.

### Later

- Career XP and Hobby XP; jobs, promotions, car, travel, pets, new locations.
- Premium.
- Android return ([ADR 0006](adr/0006-ios-only-mvp-android-parked.md)).
- Social (Supabase behind `backend()`).

## 11. Verification

See [test-gates.md](test-gates.md).
