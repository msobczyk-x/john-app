import { skyPhase } from '../sky';

describe('skyPhase', () => {
  it.each([
    [4, 'night'],
    [5, 'dawn'],
    [7, 'dawn'],
    [8, 'day'],
    [16, 'day'],
    [17, 'dusk'],
    [20, 'dusk'],
    [21, 'night'],
    [0, 'night'],
  ])('hour %i is %s', (hour, phase) => {
    expect(skyPhase(hour)).toBe(phase);
  });
});
