import {
  hardPassAvailable,
  intentionIsValid,
  SOFT_MAX_BREATH_SEC,
  softBreathSeconds,
  countUnlocks,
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

describe('countUnlocks', () => {
  const unlocks = [
    { groupId: 'a', mode: 'soft' as const, kind: 'unlock', timestamp: 10 },
    { groupId: 'a', mode: 'medium' as const, kind: 'unlock', timestamp: 20 },
    { groupId: 'b', mode: 'medium' as const, kind: 'unlock', timestamp: 30 },
    { groupId: 'b', mode: 'hard' as const, kind: 'hard-pass', timestamp: 40 },
  ];

  it('filters by kind, time, group and mode', () => {
    expect(countUnlocks(unlocks, { kind: 'unlock', since: 0 })).toBe(3);
    expect(countUnlocks(unlocks, { kind: 'unlock', since: 15 })).toBe(2);
    expect(countUnlocks(unlocks, { kind: 'unlock', since: 0, groupId: 'a' })).toBe(2);
    expect(countUnlocks(unlocks, { kind: 'unlock', since: 0, mode: 'medium' })).toBe(2);
    expect(countUnlocks(unlocks, { kind: 'hard-pass', since: 0 })).toBe(1);
  });
});
