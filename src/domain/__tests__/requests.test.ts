import {
  pendingUnlockRequest,
  type ShieldPress,
  UNLOCK_REQUEST_MAX_AGE_MS,
  urgesResisted,
} from '../friction/requests';

const press = (over: Partial<ShieldPress>): ShieldPress => ({
  id: 1,
  button: 'secondary',
  activityName: 'limit.g1',
  timestamp: 1_000,
  handled: false,
  ...over,
});

describe('pendingUnlockRequest', () => {
  const now = 2_000;

  it('returns the latest unhandled secondary press for one of our groups', () => {
    const presses = [press({ id: 1 }), press({ id: 2, activityName: 'sched.g2.s1' })];
    expect(pendingUnlockRequest(presses, now)).toEqual({ pressId: 2, groupId: 'g2' });
  });

  it('skips handled, primary, stale and foreign presses', () => {
    const presses = [
      press({ id: 1, handled: true }),
      press({ id: 2, button: 'primary' }),
      press({ id: 3, timestamp: now - UNLOCK_REQUEST_MAX_AGE_MS - 1 }),
      press({ id: 4, activityName: null }),
    ];
    expect(pendingUnlockRequest(presses, now)).toBeNull();
  });
});

describe('urgesResisted', () => {
  it('counts primary presses within the window', () => {
    const presses = [
      press({ button: 'primary', timestamp: 10 }),
      press({ button: 'primary', timestamp: 50 }),
      press({ button: 'secondary', timestamp: 20 }),
    ];
    expect(urgesResisted(presses, 0, 40)).toBe(1);
  });
});
