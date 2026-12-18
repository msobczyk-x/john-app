# QA baselines

Screenshot baselines for Gate B ([test-gates.md](../test-gates.md)): Home in the four
activity states, light and dark.

| State    | Clock | Light                                                    | Dark                                                   |
| -------- | ----- | -------------------------------------------------------- | ------------------------------------------------------ |
| Coffee   | 07:30 | [home-coffee-light](baselines/home-coffee-light.png)     | [home-coffee-dark](baselines/home-coffee-dark.png)     |
| Working  | 11:00 | [home-working-light](baselines/home-working-light.png)   | [home-working-dark](baselines/home-working-dark.png)   |
| Hobby    | 18:00 | [home-hobby-light](baselines/home-hobby-light.png)       | [home-hobby-dark](baselines/home-hobby-dark.png)       |
| Sleeping | 23:00 | [home-sleeping-light](baselines/home-sleeping-light.png) | [home-sleeping-dark](baselines/home-sleeping-dark.png) |

## Reproduce

The baselines are 1206 × 2622 captures from an iPhone 17 Pro simulator (iOS 26.5). A
different model gives a dimension mismatch, so keep one set per model.

1. Turn on Reduce Motion so the room holds frame 0:
   `xcrun simctl spawn <udid> defaults write com.apple.Accessibility ReduceMotionEnabled -bool true`,
   then restart the app.
2. Keep the simulator's stored history. The baselines show the history captured on
   18 Dec 2026 (a 28-day streak, a visiting friend, a wish that came true). Another
   history changes the numbers, so it needs its own baselines. The date matters too:
   in December the room has its tree and a snowy window.
3. Pin the app clock from the Metro debugger to Fri 18 Dec 2026 at the state's time,
   by setting the runtime store's `now` and replacing `tick` with a no-op.
4. Set the appearance with `xcrun simctl ui <udid> appearance light|dark`.
5. Wait for the Home title to name the activity, then compare a full-resolution capture
   with argent's `screenshot-diff`. The status bar is ignored. A match is 0 % mismatch.

Restore Reduce Motion and restart the app afterwards.
