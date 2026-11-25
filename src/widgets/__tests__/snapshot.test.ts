import { DEFAULT_DAY } from '@/domain/life/schedule';

import { widgetSnapshot } from '../snapshot';

/** 2026-11-23 is a Monday. */
const at = (hour: number) => new Date(2026, 10, 23, hour).getTime();
const input = {
  day: DEFAULT_DAY,
  streak: 4,
  money: 12345,
  containerUri: 'file:///group/',
};

describe('widgetSnapshot', () => {
  it('shows what John is doing at that moment', () => {
    expect(widgetSnapshot(input, at(10))).toEqual({
      title: 'John is working',
      subtitle: 'Work · until 17:00',
      streak: 4,
      money: (12345).toLocaleString(undefined, { maximumFractionDigits: 0 }),
      image: 'file:///group/john/working.png',
    });
    expect(widgetSnapshot(input, at(23)).title).toBe('John is asleep');
  });

  it('falls back to free time and no image without a container', () => {
    const s = widgetSnapshot({ ...input, containerUri: null }, at(21) + 30 * 60_000);
    expect(s.subtitle).toBe('Free time');
    expect(s.image).toBe('');
  });
});
