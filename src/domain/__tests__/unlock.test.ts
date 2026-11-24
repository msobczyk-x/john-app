import {
  hardPassAvailable,
  intentionIsValid,
  SOFT_MAX_BREATH_SEC,
  softBreathSeconds,
} from '../friction/unlock';

describe('friction', () => {
  it('lengthens the soft pause with each unlock, up to a cap', () => {
    expect(softBreathSeconds(0)).toBe(30);
    expect(softBreathSeconds(2)).toBe(60);
    expect(softBreathSeconds(50)).toBe(SOFT_MAX_BREATH_SEC);
  });

  it('requires a real intention for medium unlocks', () => {
    expect(intentionIsValid('   bored    ')).toBe(false);
    expect(intentionIsValid('reply to my sister')).toBe(true);
  });

  it('allows one hard pass a week', () => {
    expect(hardPassAvailable(0)).toBe(true);
    expect(hardPassAvailable(1)).toBe(false);
  });
});
