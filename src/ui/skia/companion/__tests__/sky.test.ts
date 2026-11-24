import { skyFor, skyPhase } from '../sky';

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

describe('skyFor', () => {
  it('keeps a sleepy companion under a night sky at noon', () => {
    expect(skyFor(12, 'sleepy', false).phase).toBe('night');
  });

  it('uses dimmer colours in dark mode', () => {
    expect(skyFor(12, 'happy', true).colors).not.toEqual(skyFor(12, 'happy', false).colors);
  });
});
