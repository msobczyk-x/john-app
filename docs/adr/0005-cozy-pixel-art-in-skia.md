# 0005. Cozy pixel art drawn in Skia

- Status: Accepted
- Date: 2026-11-25

## Context

John needs many activities, rooms and items over months of progression, and he
must also appear on the iOS shield and the widget, which only take static
images. The current vector rig cannot be exported to the shield and is costly to
extend with new activities.

## Decision

Cozy pixel art with a modern native iOS interface around it. John and the
apartment are modular sprite sheets (character frames per activity, room tiles,
furniture) drawn with a Skia atlas and nearest-neighbour sampling, frames
stepped by Reanimated. The same frames are exported as PNGs for the shield and
the widget.

For the shield, `expo-screen-time` builds the icon with
`UIImage(systemName:)` only. We patch it (`pnpm patch`) to fall back to an image
file in the App Group container, which the app writes for John's current
activity.

## Consequences

- An asset pipeline (sprite sheets, atlas metadata, PNG exports) is needed.
- Adding an activity or item is mostly an art task.
- The vector rig, `Garden` and `EggHatch` are retired; the time-of-day sky is
  reused.
- The library patch must be re-checked on every `expo-screen-time` upgrade.
