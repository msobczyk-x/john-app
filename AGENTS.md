This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Product & decisions

The app is **john.**, a life simulator driven by Screen Time ([docs/concept.md](docs/concept.md)). The MVP is iOS-only; Android is parked.

- Read [docs/plan.md](docs/plan.md) and the relevant ADRs in `docs/adr/` before feature work.
- Record every new architectural decision as an ADR in `docs/adr/` (template in its README).
- A roadmap stage is done only when its gate in [docs/test-gates.md](docs/test-gates.md) passes.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

This repo uses **pnpm** (hoisted `node_modules`, see `pnpm-workspace.yaml`). Never use npm/yarn/bun.

```bash
pnpm exec expo install <package>   # ALWAYS use to add deps — resolves SDK-compatible versions (add `-- -D` for dev deps)
pnpm start                         # start the dev server
pnpm lint                          # ESLint (eslint-config-expo + prettier), zero warnings allowed
pnpm format                        # Prettier write
pnpm typecheck                     # tsc --noEmit
pnpm check                         # lint + format:check + typecheck
pnpm exec expo-doctor              # diagnose dependency and config issues
```

Git hooks are managed by **lefthook** (`lefthook.yml`, installed by `pnpm install` via `prepare`):
pre-commit runs eslint --fix + prettier on staged files and a typecheck; pre-push runs `pnpm check`.
Packages with install scripts must be allow-listed under `allowBuilds` in `pnpm-workspace.yaml` (`pnpm approve-builds <pkg>`).

Run `pnpm check` before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `pnpm dlx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
