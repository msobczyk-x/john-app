# 0009. Career raise is part of base pay

- Status: Accepted
- Date: 2026-12-18

## Context

Stage E.3 gives John a career: calm work hours (finished, ordinary days with
no unlocks and no emergency pass) walk him up six ranks, each with a raise of
5% more, capped at 25%. The raise has to fit the payout of ADR 0007, where an
unlock trims the day's bonus but never the base pay.

## Decision

- **The raise is base pay.** This amends the ADR 0007 payout formula:
  `money = workedHours × 100 × (1 + raise) × improvementMult × streakMult`.
  Unlocks shrink only the multiplier part, so a slip never costs John his raise.
- **Rank going into the day.** `careerByDay` gives the rank John starts each
  day with, the same way the streak works; a promotion earned today pays from
  tomorrow.
- **Ranks never go down.** Calm hours only accumulate. A promotion is a life
  event (ADR 0008) on the first finished day its threshold is crossed; the
  current rank is a selector.
- `payBreakdown` shows the raise as its own row (`raiseBonus`), and the parts
  still sum to the day's pay.

## Consequences

- An intern earns exactly what ADR 0007 paid; the golden 963-coin example
  holds, and a Junior day pins 1011 coins.
- A promoted user earns up to 25% more for the same hours, which speeds up
  the shop. Rebalance prices if that runs out too fast.
- Changing the ranks retells past pay, the trade ADR 0007 already makes.
