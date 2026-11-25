# 0004. Pivot to john., a life simulator

- Status: Accepted
- Date: 2026-11-25
- Supersedes: the blob companion, health and garden model from the first plan

## Context

The first version was a screen-time blocker with a gamified creature: XP,
levels, health that wilted on bad days, a garden. Competitors (Focus Friend,
alive, Finch, Forest) already cover "pet + timer". A health score that drops
also adds guilt, which the product wants to avoid.

## Decision

The app becomes **john.**, "a life simulator powered by your real life". John is
both the app name and the hero, a person whose day follows the user's schedule
(Morning, Work, Hobby, Sleep). Progress is passive: Money from worktime, Life
Points from free-time limits kept, Happiness as a state. Rewards scale with the
user's improvement against their own baseline. The shield becomes part of the
story ("John is working. Let him finish."). Full concept: `docs/concept.md`.

## Consequences

- Kept: the blocking engine, sync, storage, streaks, friction modes, UI kit,
  widget and weekly summary.
- Replaced: app groups become one distraction list plus a day schedule; the
  vector companion, garden, health and mood go; XP and levels go quiet until
  Career and Hobby XP return after the MVP; challenges are hidden.
- New domain module `src/domain/life/`.
- Display name changes to "john."; bundle IDs and the App Group stay.
