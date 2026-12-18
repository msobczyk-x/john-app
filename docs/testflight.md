# TestFlight study (Stage D)

How to get john. to 30–50 testers and read the results. Go/no-go thresholds
live in [test-gates.md](test-gates.md#gate-d--validation).

## Prerequisites

- A paid Apple Developer team. Put its Team ID in `app.json`
  (`ios.appleTeamId`; the current `D3UX58G858` is a free personal team).
- Family Controls **distribution** approval for the app and all 4 extensions
  ([store-compliance.md](store-compliance.md#family-controls-entitlement)).
  Development builds on your own iPhone work without it; TestFlight does not.
  Even those development builds need the paid team: a free personal team cannot
  sign the Family Controls (Development) capability at all. Checked 2026-12-18 with
  `xcodebuild -destination 'generic/platform=iOS' -allowProvisioningUpdates`:
  "Personal development teams … do not support the Family Controls (Development)
  capability", for the app and all 4 extensions.
- The physical-iPhone checks in [Gate A](test-gates.md#gate-a--tech-poc).

## Build and upload

`eas.json` has three profiles: `development` (dev client on your phone),
`preview` (internal ad hoc) and `production` (App Store / TestFlight, build
number auto-incremented on EAS).

```bash
pnpm dlx eas-cli@latest build --platform ios --profile production
pnpm dlx eas-cli@latest submit --platform ios --profile production --latest
```

Then add testers in App Store Connect › TestFlight. External testers need a
Beta App Review; reuse the review notes from store-compliance.md.

## What testers do

1. Install, finish onboarding, and keep using their phone normally for the
   7-day settling-in week.
2. Live with john. for at least 3 more weeks.
3. On day 7 and day 30, open Progress › **Share your results** and send the
   message to the team (email or a form). Nothing is sent automatically.

## Reading the results

Each shared message ends with one JSON line (`ValidationReport`,
`src/domain/life/metrics.ts`):

| Field                            | Metric                                    |
| -------------------------------- | ----------------------------------------- |
| `weeklyReclaimed`                | Weekly Time Reclaimed (minutes, per week) |
| `restrictionsActive` at D7 / D30 | Restriction retention                     |
| `medianAppMinutes`               | Time in john. itself (lower is better)    |
| `improvementPct`                 | Distracting time vs the settling-in week  |
| `unlocksLast7Days`, `bestStreak` | Friction and habit context                |

Paste the JSON lines into a sheet, one row per tester per check-in.
