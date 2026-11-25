# 0001. `expo-screen-time` is the native layer

- Status: Accepted
- Date: 2026-11-24 (recorded 2026-11-25)

## Context

Blocking apps needs FamilyControls, ManagedSettings and DeviceActivity on iOS,
four app extensions, and an App Group. Writing and maintaining that ourselves is
a large native surface for a small team.

## Decision

Use [`expo-screen-time`](https://github.com/magrinj/expo-screen-time) through
its config plugin. It generates the DeviceActivityMonitor, DeviceActivityReport,
ShieldConfiguration and ShieldAction extensions and exposes picker, monitoring,
blocking, shield and unlock APIs to JS. All calls go through the thin wrapper in
`src/screentime/`. No custom native modules; small gaps are fixed with
`pnpm patch` against the library.

## Consequences

- Usage minutes never reach JS; the app only sees threshold events, interval
  boundaries and shield interactions. The economy is built on those.
- The shield icon is SF Symbol only. Showing John needs a patch (see ADR 0005).
- At most 19 monitored activities, validated in `src/domain/groups/activities.ts`.
- Library upgrades must re-apply and re-test any patch.
