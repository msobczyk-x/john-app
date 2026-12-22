import { album, type AlbumPhoto, photoScene } from '../life/album';
import type { LifeEvent } from '../life/story/types';

const events: LifeEvent[] = [
  { id: 'm', day: '2026-11-20', kind: 'moment', key: 'k', activity: 'reading', text: 'x' },
  { id: 'v', day: '2026-11-09', kind: 'visitor', visitor: 'cat' },
  { id: 'p', day: '2026-11-12', kind: 'promotion', rank: 'junior' },
  { id: 'g', day: '2026-12-02', kind: 'mastery', hobby: 'gardening', level: 2 },
];

describe('album', () => {
  it('dates the pages John has earned and locks the rest', () => {
    const pages = album(events);
    const taken = pages.filter((p) => p.day);
    expect(taken.map((p) => [p.id, p.day])).toEqual([
      ['visitor:cat', '2026-11-09'],
      ['promotion:junior', '2026-11-12'],
      ['mastery:gardening:2', '2026-12-02'],
    ]);
    expect(pages.find((p) => p.id === 'visitor:friend')?.day).toBeNull();
    expect(pages.find((p) => p.id === 'promotion:director')?.day).toBeNull();
  });

  it('holds every visitor, promotion and hobby level in a fixed order', () => {
    const ids = album([]).map((p) => p.id);
    // 3 visitors, 5 promotions past Intern, 5 hobbies × 4 levels past Beginner.
    expect(ids).toHaveLength(28);
    expect(ids.slice(0, 4)).toEqual([
      'visitor:cat',
      'visitor:friend',
      'visitor:bird',
      'promotion:junior',
    ]);
    expect(ids.at(-1)).toBe('mastery:gardening:5');
    expect(album([...events].reverse()).map((p) => p.id)).toEqual(ids);
  });

  it('keeps the first day a page was earned', () => {
    const again: LifeEvent = { id: 'v2', day: '2026-11-30', kind: 'visitor', visitor: 'cat' };
    expect(album([again, ...events])[0].day).toBe('2026-11-09');
  });

  it('pictures the room on that day, doing what earned the page', () => {
    const [cat, , , junior] = album(events);
    expect(photoScene({ ...cat, day: cat.day! })).toEqual({
      activity: 'idle',
      life: { visitors: ['cat'], desk: 0, props: [], season: 'autumn', tree: false, touches: [] },
    });
    const gardening = album(events).find((p) => p.id === 'mastery:gardening:2')!;
    expect(photoScene({ ...gardening, day: gardening.day! })).toMatchObject({
      activity: 'gardening',
      life: { props: ['gardening'], season: 'winter', tree: true },
    });
    expect(photoScene({ ...junior, day: junior.day! }).activity).toBe('working');
  });
});

describe('goal pages', () => {
  const goalEvent: LifeEvent = {
    id: 'goal:sleep-better:2',
    day: '2026-11-15',
    kind: 'goal',
    goal: 'sleep-better',
    milestone: 2,
  };

  it('open the album with a locked page per milestone of each picked goal', () => {
    const pages = album([...events, goalEvent], ['sleep-better', 'be-present']);
    expect(pages.slice(0, 6).map((p) => [p.id, p.day])).toEqual([
      ['goal:sleep-better:1', null],
      ['goal:sleep-better:2', '2026-11-15'],
      ['goal:sleep-better:4', null],
      ['goal:be-present:1', null],
      ['goal:be-present:2', null],
      ['goal:be-present:4', null],
    ]);
    expect(pages).toHaveLength(28 + 6);
  });

  it('show only the earned pages of an earlier goal, after the picked ones', () => {
    const pages = album([...events, goalEvent], ['be-present']);
    expect(pages.slice(0, 5).map((p) => [p.id, p.day])).toEqual([
      ['goal:be-present:1', null],
      ['goal:be-present:2', null],
      ['goal:be-present:4', null],
      ['goal:sleep-better:2', '2026-11-15'],
      ['visitor:cat', '2026-11-09'],
    ]);
  });

  it('hold one page per milestone, dated by the first event, even if it is told twice', () => {
    const again: LifeEvent = { ...goalEvent, day: '2026-11-29' };
    for (const picked of [[], ['sleep-better']] as const) {
      const pages = album([again, goalEvent, goalEvent], picked);
      expect(pages.filter((p) => p.id === goalEvent.id).map((p) => p.day)).toEqual(['2026-11-15']);
    }
  });

  it('hold no pages for a goal that was never picked', () => {
    const goalsIn = (pages: AlbumPhoto[]) => [
      ...new Set(pages.flatMap((p) => (p.kind === 'goal' ? [p.goal] : []))),
    ];
    // Sleep better was picked earlier: its event is the proof. The other three never were.
    expect(goalsIn(album([goalEvent], ['be-present']))).toEqual(['be-present', 'sleep-better']);
    expect(goalsIn(album(events, []))).toEqual([]);
  });

  it('picture the keepsake as it stood at that milestone', () => {
    const page = album([goalEvent], ['sleep-better'])[1];
    expect(photoScene({ ...page, day: page.day! })).toMatchObject({
      activity: 'sleeping',
      life: { touches: [{ goal: 'sleep-better', level: 2 }] },
    });
  });
});
