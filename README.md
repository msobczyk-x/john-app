# john.

**A life simulator powered by your real life.** Less scrolling. More living.

John is a pixel-art character whose day follows yours: he works while your distracting apps are
blocked, plays guitar or reads in your free time, and sleeps when you should. The less you use your
phone, the better John's life becomes. Built with React Native (Expo), `expo-screen-time` and Skia.

## Docs

- [Concept](docs/concept.md): the product idea, economy and positioning
- [Plan](docs/plan.md): engineering plan and roadmap
- [ADRs](docs/adr/README.md): architecture decisions
- [Test gates](docs/test-gates.md): what must pass before a roadmap stage is done
- [Store compliance](docs/store-compliance.md): entitlements, privacy and review notes
- [TestFlight study](docs/testflight.md): building, testers and reading results

## Setup

Requirements: Node 22+ and pnpm (`corepack enable`).

```bash
pnpm install      # also installs the lefthook git hooks
pnpm start
```

The native Screen Time modules require a development build (`pnpm ios`), not Expo Go. The MVP is
iOS-only; blocking has to be tested on a physical iPhone. Android is parked: its code stays and must
keep typechecking, but it gets no new features ([ADR 0006](docs/adr/0006-ios-only-mvp-android-parked.md)).

## Scripts

| Script              | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `pnpm lint`         | ESLint, zero warnings allowed                           |
| `pnpm format`       | Prettier write                                          |
| `pnpm format:check` | Prettier check                                          |
| `pnpm typecheck`    | `tsc --noEmit`                                          |
| `pnpm check`        | lint + format check + typecheck + tests                 |
| `pnpm icons`        | re-render icon, splash and favicon from the sprite data |

## Git hooks (lefthook)

- **pre-commit**: `eslint --fix` and `prettier --write` on staged files (fixes are re-staged), then a typecheck.
- **pre-push**: `pnpm check`.
