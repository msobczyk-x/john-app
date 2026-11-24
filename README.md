# screen-time-block

A React Native (Expo) app that helps people cut screen time and doom-scrolling. It uses Screen Time
blocking (via `expo-screen-time`) together with gamification: streaks, XP, a Skia-animated
companion, and challenges.

## Setup

Requirements: Node 22+ and pnpm (`corepack enable`).

```bash
pnpm install      # also installs the lefthook git hooks
pnpm start
```

The native Screen Time modules require a development build (`pnpm exec expo run:ios|android`), not Expo Go.
On iOS, blocking has to be tested on a physical iPhone.

## Scripts

| Script              | What it does                    |
| ------------------- | ------------------------------- |
| `pnpm lint`         | ESLint, zero warnings allowed   |
| `pnpm format`       | Prettier write                  |
| `pnpm format:check` | Prettier check                  |
| `pnpm typecheck`    | `tsc --noEmit`                  |
| `pnpm check`        | lint + format check + typecheck |

## Git hooks (lefthook)

- **pre-commit**: `eslint --fix` and `prettier --write` on staged files (fixes are re-staged), then a typecheck.
- **pre-push**: `pnpm check`.
