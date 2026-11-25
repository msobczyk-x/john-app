# 0007. Derived earnings, purchase ledger, no punishment

- Status: Accepted
- Date: 2026-11-25

## Context

John's economy (Money, Life Points, Happiness) must be fair to people starting
from very different screen time, must not punish slips, must be hard to game,
and must not drift if a sync is missed. The app only sees threshold buckets,
schedule boundaries and shield interactions (ADR 0001).

## Decision

- **Earnings are derived** from stored history by `computeProgress`, never kept
  as a running balance. Spending is an append-only `purchases` table in the
  backend contract. Balance = earnings − purchases.
- **Payout:** `money = workedHours × 100 × improvementMult × streakMult`, with
  `improvementMult = 1 + min(improvement, 0.5)` against the distractive-time
  baseline and `streakMult = 1 + 0.01 × min(streak, 30)`. Reaching the personal
  goal keeps `improvementMult` at its maximum.
- **No punishment:** an unlock lowers that day's bonus only. John never dies,
  gets sick or loses items.
- **No pay-to-progress:** in-game currency is never sold for real money.

## Consequences

- Rebalancing changes past earnings too; tune before TestFlight, then version
  the formula if it changes after launch.
- Golden tests pin the worked example (×1.605, 963 coins).
- Caps bound what gaming the system can earn.
