import type { RoomLife } from '@/domain/life/room';
import { roomLabel } from '@/features/life/copy';

import { ROOM_H, roomFrame, SLOT_ITEMS, visitorSpots } from '../room';
import { composeFrame, PALETTE, type SceneName, SCENES } from '../sprites';

const FULL = Object.fromEntries(
  Object.entries(SLOT_ITEMS).map(([slot, items]) => [slot, items[0]]),
);
const SIZE = { width: 70, top: 3 };

const djb2 = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return h;
};
const grid = (frame: ReturnType<typeof roomFrame>) =>
  JSON.stringify(composeFrame(frame, SIZE.width, ROOM_H + SIZE.top));

const NOTHING: RoomLife = {
  visitors: [],
  desk: 0,
  props: [],
  season: 'summer',
  tree: false,
  touches: [],
};
const EVERYTHING: RoomLife = {
  visitors: ['cat', 'friend', 'bird'],
  desk: 2,
  props: ['reading', 'guitar', 'training', 'painting'],
  season: 'winter',
  tree: true,
  touches: [],
};
const SEASONS = ['winter', 'spring', 'summer', 'autumn'] as const;

/** The x and y of every cell that differs between two drawn rooms. */
function changed(a: ReturnType<typeof roomFrame>, b: ReturnType<typeof roomFrame>) {
  const ga = composeFrame(a, SIZE.width, ROOM_H + SIZE.top);
  const gb = composeFrame(b, SIZE.width, ROOM_H + SIZE.top);
  return ga.flatMap((row, y) => row.flatMap((c, x) => (c === gb[y][x] ? [] : [{ x, y }])));
}
/** Room coordinates are shifted by the centring margin and the extra top rows. */
const DX = (SIZE.width - 64) / 2;
const scenes = Object.keys(SCENES) as SceneName[];

describe('roomFrame', () => {
  // Pinned from the room as drawn before the room told John's story (shop and onboarding).
  it.each([
    ['idle', 3207206121],
    ['vacation', 801631948],
    ['coffee', 1635279074],
    ['working', 719069502],
    ['reading', 387865127],
    ['guitar', 1296755323],
    ['training', 229207089],
    ['painting', 2710047533],
    ['sleeping', 60791857],
  ] as const)('draws the %s room without life exactly as before', (scene, hash) => {
    expect(djb2(grid(roomFrame(SCENES[scene][0], FULL, SIZE)))).toBe(hash);
  });

  it.each(scenes)('adds nothing to the %s room for an empty life on a summer night', (scene) => {
    const john = SCENES[scene][0];
    expect(grid(roomFrame(john, FULL, SIZE, { life: NOTHING, activity: scene, night: true }))).toBe(
      grid(roomFrame(john, FULL, SIZE)),
    );
  });

  it.each(SEASONS)('paints %s on the window glass only', (season) => {
    const john = SCENES.idle[0];
    const cells = changed(
      roomFrame(john, {}, SIZE, { life: { ...NOTHING, season }, activity: 'idle' }),
      roomFrame(john, {}, SIZE),
    );
    expect(cells.length).toBeGreaterThan(0);
    for (const { x, y } of cells) {
      expect(x - DX).toBeGreaterThanOrEqual(25);
      expect(x - DX).toBeLessThanOrEqual(38);
      expect(y - SIZE.top).toBeGreaterThanOrEqual(4);
      expect(y - SIZE.top).toBeLessThanOrEqual(17);
    }
  });

  it('puts up the tree on the side the friend is not standing', () => {
    const john = SCENES.working[0];
    const withTree = (life: RoomLife, furniture: Record<string, string>) =>
      changed(
        roomFrame(john, furniture, SIZE, { life: { ...life, tree: true }, activity: 'working' }),
        roomFrame(john, furniture, SIZE, { life, activity: 'working' }),
      ).map(({ x }) => x - DX);
    const alone = withTree(NOTHING, {});
    expect(alone.length).toBeGreaterThan(0);
    expect(Math.max(...alone)).toBeLessThan(32);
    // A bookshelf on the right puts the friend on the left, so the tree goes right.
    const friendLeft = withTree({ ...NOTHING, visitors: ['friend'] }, { floorRight: 'bookshelf' });
    expect(Math.min(...friendLeft)).toBeGreaterThan(32);
  });

  it.each(scenes)('shows a fuller life in the %s room', (scene) => {
    const john = SCENES[scene][0];
    expect(grid(roomFrame(john, FULL, SIZE, { life: EVERYTHING, activity: scene }))).not.toBe(
      grid(roomFrame(john, FULL, SIZE)),
    );
  });

  it('dresses the desk only while John works', () => {
    const at = (scene: SceneName, desk: RoomLife['desk']) =>
      grid(
        roomFrame(SCENES[scene][0], FULL, SIZE, { life: { ...NOTHING, desk }, activity: scene }),
      );
    expect(at('working', 1)).not.toBe(at('working', 0));
    expect(at('working', 2)).not.toBe(at('working', 1));
    expect(at('idle', 2)).toBe(at('idle', 0));
  });

  it("hides the prop for the hobby John is doing, since he's using it", () => {
    const at = (props: RoomLife['props']) =>
      grid(
        roomFrame(SCENES.guitar[0], FULL, SIZE, {
          life: { ...NOTHING, props },
          activity: 'guitar',
        }),
      );
    expect(at(['guitar'])).toBe(at([]));
    expect(at(['reading'])).not.toBe(at([]));
  });

  it('keeps goal keepsakes on the ledge under the left wall picture', () => {
    const john = SCENES.working[0];
    const touches = [
      { goal: 'sleep-better', level: 1 },
      { goal: 'focus-work', level: 2 },
      { goal: 'be-present', level: 3 },
    ] as const;
    const cells = changed(
      roomFrame(john, FULL, SIZE, {
        life: { ...NOTHING, touches: [...touches] },
        activity: 'working',
      }),
      roomFrame(john, FULL, SIZE, { life: NOTHING, activity: 'working' }),
    );
    expect(cells.length).toBeGreaterThan(0);
    for (const { x, y } of cells) {
      expect(x - DX).toBeGreaterThanOrEqual(4);
      expect(x - DX).toBeLessThanOrEqual(19);
      expect(y - SIZE.top).toBeGreaterThanOrEqual(19);
      expect(y - SIZE.top).toBeLessThanOrEqual(27);
    }
  });

  it('adds a ribbon, clear of a visiting friend, at the second milestone and gilds the keepsake at the last', () => {
    const john = SCENES.idle[0];
    const at = (level: number) =>
      composeFrame(
        roomFrame(john, {}, SIZE, {
          life: { ...NOTHING, visitors: ['friend'], touches: [{ goal: 'focus-work', level }] },
          activity: 'idle',
        }),
        SIZE.width,
        ROOM_H + SIZE.top,
      );
    const count = (g: (string | null)[][], color: string) =>
      g.flat().filter((c) => c === color).length;
    const [one, two, three] = [at(1), at(2), at(3)];
    expect(count(two, PALETTE.R)).toBe(count(one, PALETTE.R) + 2);
    expect(count(three, PALETTE.E)).toBeGreaterThan(count(two, PALETTE.E));
  });
});

describe('visitorSpots', () => {
  const life: RoomLife = { ...NOTHING, visitors: ['cat', 'friend', 'bird'] };

  it('puts the cat on the sill and the bird at the window', () => {
    expect(visitorSpots({ life, activity: 'working' }, {})).toEqual([
      { id: 'cat', spot: 'sill' },
      { id: 'friend', spot: 'left' },
      { id: 'bird', spot: 'window' },
    ]);
  });

  it('seats the friend in the armchair, or stands them where the floor is free', () => {
    const friend = (furniture: Parameters<typeof visitorSpots>[1]) =>
      visitorSpots({ life: { ...NOTHING, visitors: ['friend'] }, activity: 'idle' }, furniture)[0]
        ?.spot;
    expect(friend({ floorRight: 'armchair' })).toBe('armchair');
    expect(friend({ floorLeft: 'monstera' })).toBe('right');
    expect(friend({ floorRight: 'bookshelf' })).toBe('left');
    expect(friend({ floorLeft: 'monstera', floorRight: 'bookshelf' })).toBe('left');
  });

  it('only keeps the cat while John sleeps or is away', () => {
    for (const activity of ['sleeping', 'vacation'] as const) {
      expect(visitorSpots({ life, activity }, {}).map((v) => v.id)).toEqual(['cat']);
    }
  });
});

describe('roomLabel', () => {
  it('says who is visiting', () => {
    expect(roomLabel('working', ['cat'])).toBe(
      'John is working in his apartment. A cat is on the windowsill.',
    );
    expect(roomLabel('idle', [])).toBe('John is taking it easy in his apartment.');
  });

  it('mentions the December tree', () => {
    expect(roomLabel('idle', [], true)).toBe(
      'John is taking it easy in his apartment. A Christmas tree stands in the corner.',
    );
  });

  it('names the goals whose keepsakes are on the shelf', () => {
    expect(
      roomLabel('idle', [], false, [
        { goal: 'sleep-better', level: 1 },
        { goal: 'focus-work', level: 2 },
        { goal: 'be-present', level: 3 },
      ]),
    ).toBe(
      'John is taking it easy in his apartment. A little shelf keeps mementos of our goals: Sleep better, Focus at work and Be present.',
    );
  });
});
