# Architecture decision records

One file per decision, numbered in order. A decision is never edited away: a
new ADR supersedes it, and the old one's status says so.

| ADR                                                      | Decision                                         | Status   |
| -------------------------------------------------------- | ------------------------------------------------ | -------- |
| [0001](0001-expo-screen-time-native-layer.md)            | `expo-screen-time` is the native layer           | Accepted |
| [0002](0002-skia-reanimated-rendering.md)                | Skia + Reanimated for scenes and motion          | Accepted |
| [0003](0003-local-first-backend-interface.md)            | Local-first storage behind `backend()`           | Accepted |
| [0004](0004-pivot-to-john-life-sim.md)                   | Pivot to john., a life simulator                 | Accepted |
| [0005](0005-cozy-pixel-art-in-skia.md)                   | Cozy pixel art drawn in Skia                     | Accepted |
| [0006](0006-ios-only-mvp-android-parked.md)              | iOS-only MVP, Android parked                     | Accepted |
| [0007](0007-economy-derived-earnings-purchase-ledger.md) | Derived earnings, purchase ledger, no punishment | Accepted |
| [0008](0008-life-event-stream.md)                        | One life-event stream for what happens to John   | Accepted |
| [0009](0009-career-raise-in-base-pay.md)                 | Career raise is part of base pay                 | Accepted |
| [0010](0010-shared-goals.md)                             | Shared goals, counted in kept days               | Accepted |

## Template

```markdown
# NNNN. Title

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context

What forces are at play and why a decision is needed.

## Decision

What we do.

## Consequences

What becomes easier, what becomes harder, what we give up.
```
