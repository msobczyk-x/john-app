# 0003. Local-first storage behind `backend()`

- Status: Accepted
- Date: 2026-11-24 (recorded 2026-11-25)

## Context

The MVP has no server, and the privacy story ("Data Not Collected") depends on
that. A social backend (Supabase) may come later and should not need a rewrite.

## Decision

All storage goes through `backend()` in `src/backend/`, an async, table-shaped
contract. The SQLite adapter ships; a memory adapter backs the contract tests in
`src/backend/__tests__/`. Screens read through React Query. Game state that can
be derived from history (earnings, streaks) is computed, not stored.

## Consequences

- New tables (such as `purchases`, ADR 0007) are added to the contract, both
  adapters and the contract tests together.
- Adding a remote adapter later means updating the privacy declarations in
  `docs/store-compliance.md` first.
