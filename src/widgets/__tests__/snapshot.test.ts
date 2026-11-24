import { widgetSnapshot } from '../snapshot';

const base = {
  name: 'Pip',
  mood: 'happy' as const,
  streak: 4,
  level: 3,
  baselineDaysLeft: 0,
  baselineDays: 7,
  budgets: [
    { name: 'Social', used: 10, limit: 30 },
    { name: 'Video', used: 40, limit: 45 },
  ],
};

describe('widgetSnapshot', () => {
  it('shows the tightest remaining budget', () => {
    expect(widgetSnapshot(base)).toEqual({
      face: '😊',
      title: 'Pip is thriving',
      budget: 'Video · 5 min left',
      streak: 4,
      level: 3,
    });
  });

  it('calls out a reached limit', () => {
    const s = widgetSnapshot({
      ...base,
      mood: 'sleepy',
      budgets: [{ name: 'Social', used: 30, limit: 30 }],
    });
    expect(s).toMatchObject({
      face: '😴',
      title: 'Pip is napping',
      budget: 'Social limit reached',
    });
  });

  it('shows baseline progress and the empty state', () => {
    expect(widgetSnapshot({ ...base, baselineDaysLeft: 5 }).budget).toBe(
      'Baseline week · day 3 of 7',
    );
    expect(widgetSnapshot({ ...base, budgets: [] }).budget).toBe('No limits yet');
  });
});
