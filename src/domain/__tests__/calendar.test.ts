import { dayWithJohn, holidayOn, seasonOf, treeUp } from '../life/calendar';

describe('seasonOf', () => {
  it.each([
    ['2026-12-01', 'winter'],
    ['2027-02-28', 'winter'],
    ['2027-03-01', 'spring'],
    ['2027-05-31', 'spring'],
    ['2027-06-01', 'summer'],
    ['2027-08-31', 'summer'],
    ['2027-09-01', 'autumn'],
    ['2027-11-30', 'autumn'],
  ] as const)('puts %s in %s (northern hemisphere)', (day, season) => {
    expect(seasonOf(day)).toBe(season);
  });
});

describe('treeUp', () => {
  it('stands the tree for all of December only', () => {
    expect(treeUp('2026-11-30')).toBe(false);
    expect(treeUp('2026-12-01')).toBe(true);
    expect(treeUp('2026-12-31')).toBe(true);
    expect(treeUp('2027-01-01')).toBe(false);
  });
});

describe('holidayOn', () => {
  it.each([
    ['2026-12-23', null],
    ['2026-12-24', 'christmas'],
    ['2026-12-26', 'christmas'],
    ['2026-12-27', null],
    ['2026-12-31', 'newYear'],
    ['2027-01-01', 'newYear'],
    ['2027-01-02', null],
  ] as const)('reads %s as %s', (day, holiday) => {
    expect(holidayOn(day)).toBe(holiday);
  });
});

describe('dayWithJohn', () => {
  it('counts the move-in day as day 1, across months and clock changes', () => {
    expect(dayWithJohn('2026-03-20', '2026-03-20')).toBe(1);
    // Spans the March and October clock changes.
    expect(dayWithJohn('2026-06-27', '2026-03-20')).toBe(100);
    expect(dayWithJohn('2027-03-19', '2026-03-20')).toBe(365);
  });
});
