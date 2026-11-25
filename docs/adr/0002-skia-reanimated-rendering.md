# 0002. Skia + Reanimated for scenes and motion

- Status: Accepted
- Date: 2026-11-24 (recorded 2026-11-25)

## Context

The product's edge is a living scene and polished motion. Animations driven
from the JS thread drop frames.

## Decision

Draw scenes and key visuals with `@shopify/react-native-skia`, driven by
Reanimated shared values on the UI thread. Gesture Handler for touch, expo-haptics
for feedback. Motion tokens live in `src/ui/motion.ts`.

## Consequences

- 60/120 fps is achievable and checked with the profiler in the test gates.
- Skia cannot render on the iOS shield or in widgets; those get static images.
- Reduced Motion must have a static path for every animation.
