# 0006. iOS-only MVP, Android parked

- Status: Accepted
- Date: 2026-11-25

## Context

The concept is designed around iOS Screen Time limits (static shield, no usage
minutes). Android works today, including an accessibility detector that needs a
Play declaration and video. Building and testing the new game on both platforms
doubles the work before the idea is validated.

## Decision

The MVP ships on iOS only. Android code stays in the repo and must keep
typechecking, but gets no new features or device testing. `accessibilityEngine`
is set to `false` in `app.json` until Android returns. The Android sections of
`docs/store-compliance.md` are kept but marked parked.

## Consequences

- Platform-specific code for new features is iOS-only; shared logic stays in
  `src/domain/`, which keeps an Android return cheap.
- Android regressions can pile up unnoticed; returning starts with a full
  Android QA pass.
