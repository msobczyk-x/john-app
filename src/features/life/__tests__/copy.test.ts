import type { CheckInAnswer } from '@/domain/life/check-in';

import { checkInChoice, checkInReply } from '../copy';

const week = '2026-12-14';
const today = '2026-12-22';
const harder = { week, choice: 'harder', target: 6, starts: '2026-12-21' } as const;

describe('weekly check-in copy', () => {
  it('puts the new target on the button', () => {
    expect(checkInChoice('sleep-better', harder)).toBe('A bit harder: 6 nights a week');
    expect(checkInChoice('focus-work', { ...harder, choice: 'easier', target: 1 })).toBe(
      'Ease off: 1 workday a week',
    );
  });

  it('says when a change starts only while it is still ahead', () => {
    const later: CheckInAnswer = { ...harder, starts: '2026-12-28' };
    expect(checkInReply('sleep-better', harder, today)).not.toContain('Monday');
    expect(checkInReply('sleep-better', later, today)).toContain('We start on Monday.');
    expect(checkInReply('sleep-better', later, '2026-12-28')).not.toContain('Monday');
  });

  it('names the goal swapped to', () => {
    const swap: CheckInAnswer = { week, choice: 'swap', to: 'be-present', starts: today };
    expect(checkInReply('sleep-better', swap, today)).toContain('Be present');
  });
});
