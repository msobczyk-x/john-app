# john.

**A life simulator powered by your real life.** Less scrolling. More living.

<p align="center">
  <img src="docs/media/john-day.gif" width="512" alt="A day with John in pixel art: morning coffee, working at his desk while a bird visits the window, gardening and playing guitar with a friend at dusk, and sleeping at night, in a December room with a Christmas tree.">
</p>

John is a pixel-art character whose day follows yours. He works while your distracting apps are
blocked, plays guitar or tends his plants in your free time, and sleeps when you should. The less
you use your phone, the better his life gets: he earns money, gets promoted, furnishes his flat,
and makes friends who drop by.

## Screenshots

<p align="center">
  <img src="docs/media/home.jpg" width="240" alt="Home: John working at his desk, with his money, Life Points and today's pay">
  <img src="docs/media/night.jpg" width="240" alt="Home at night in dark mode: John asleep">
  <img src="docs/media/shop.jpg" width="240" alt="Shop: hobbies bought with Life Points and furniture bought with money">
</p>
<p align="center">
  <img src="docs/media/album.jpg" width="240" alt="John's album: a photo for each visitor, promotion and hobby level, with locked pages still to earn">
  <img src="docs/media/week.jpg" width="240" alt="The weekly story: John's week, told from his diary">
  <img src="docs/media/widget.jpg" width="240" alt="Home screen widget showing what John is doing now">
</p>

## How it works

You set up your day once: morning, work, hobby and sleep blocks, plus a daily limit for free time.
john. turns that plan into Screen Time schedules and lets John live it.

| Your day    | John                                 | Your phone                   |
| ----------- | ------------------------------------ | ---------------------------- |
| Work block  | works and earns money                | distracting apps are blocked |
| Hobby block | reads, plays guitar, trains, gardens | the free-time limit applies  |
| Sleep block | sleeps                               | night restrictions           |

- **Money** comes from calm workdays and buys furniture: 30 pieces across eight spots in the room.
- **Life Points** come from keeping your free-time limit and buy hobbies.
- **Career and hobby levels** grow with calm hours. Promotions raise John's pay and, at Associate
  and Lead, his desk; a hobby practised to Regular leaves its gear in the room.
- **Visitors** turn up as you keep going: a cat after a 3-day streak, a friend after three
  glowing days, a bird when John's weekly wish comes true.
- **A diary, a weekly story and an album** keep track of John's life. The seasons and holidays
  show in his window and his diary.

The app rewards time away from it, not time in it: you open it about once a day to see what
changed. Blocking is friction, not a cage. You can always get through; an unlock just trims John's
bonus for the day.

More in [the concept](docs/concept.md).

## Status

- iOS only for the MVP. The Android code is kept typechecking but gets no new features
  ([ADR 0006](docs/adr/0006-ios-only-mvp-android-parked.md)).
- The game, its screens and the widget run on the iOS simulator.
- Real blocking needs a physical iPhone **and a paid Apple Developer team**: a free personal team
  cannot sign the Family Controls capability at all
  ([details](docs/testflight.md#prerequisites)). TestFlight also needs Apple's Family Controls
  distribution approval.

## Tech

- [Expo](https://expo.dev) SDK 58 with Expo Router, React Native, TypeScript and the React Compiler
- [`expo-screen-time`](https://github.com/magrinj/expo-screen-time) for Family Controls, DeviceActivity and
  ManagedSettings, with a patch so the block screen can show John
  ([ADR 0001](docs/adr/0001-expo-screen-time-native-layer.md))
- [Skia](https://shopify.github.io/react-native-skia/) and Reanimated for the pixel art, which is
  drawn from text sprites ([ADR 0005](docs/adr/0005-cozy-pixel-art-in-skia.md))
- Local-first storage in SQLite behind a backend interface
  ([ADR 0003](docs/adr/0003-local-first-backend-interface.md)), with Zustand and TanStack Query
- `expo-widgets` for the home screen widget
- Jest for the domain, and [Argent](https://docs.swmansion.com/argent/) for simulator
  QA and the end-to-end onboarding test

The game rules are pure TypeScript in `src/domain/` with no React Native imports. John's life is
derived from your Screen Time history as a stream of events, not stored as mutable state
([ADR 0008](docs/adr/0008-life-event-stream.md)).

```
src/
  app/          screens (Expo Router)
  domain/       game rules: schedule, economy, career, shop, story, album
  features/     hooks that join the domain to stored data
  backend/      storage adapters (SQLite, memory)
  screentime/   native Screen Time bridge and shield images
  ui/           components, theme and the pixel-art renderer
  widgets/      home screen widget
```

## Setup

Requirements: Node 22+, pnpm (`corepack enable`) and Xcode for the iOS build.

```bash
pnpm install      # also installs the lefthook git hooks
pnpm ios          # build and run the development client on the simulator
pnpm start        # start Metro for an existing development build
```

The native Screen Time modules need a development build, not Expo Go.

## Scripts

| Script            | What it does                                                     |
| ----------------- | ---------------------------------------------------------------- |
| `pnpm check`      | lint, format check, typecheck and tests                          |
| `pnpm test`       | Jest                                                             |
| `pnpm lint`       | ESLint, zero warnings allowed                                    |
| `pnpm format`     | Prettier write                                                   |
| `pnpm typecheck`  | `tsc --noEmit`                                                   |
| `pnpm room <dir>` | render preview PNGs of John's room in many states                |
| `pnpm day <file>` | render the animated day at the top of this README (needs ffmpeg) |
| `pnpm icons`      | re-render the icon, splash and favicon from the sprite data      |

Git hooks (lefthook): **pre-commit** runs `eslint --fix` and `prettier --write` on staged files,
then a typecheck. **pre-push** runs `pnpm check`.

## Docs

- [Concept](docs/concept.md): the product idea, economy and positioning
- [Plan](docs/plan.md): engineering plan and roadmap
- [ADRs](docs/adr/README.md): architecture decisions
- [Test gates](docs/test-gates.md): what must pass before a roadmap stage is done
- [QA baselines](docs/qa/README.md): screenshot baselines and how to re-shoot them
- [Store compliance](docs/store-compliance.md): entitlements, privacy and review notes
- [TestFlight study](docs/testflight.md): building, testers and reading results
