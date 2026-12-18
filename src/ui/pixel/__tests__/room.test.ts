import type { RoomLife } from '@/domain/life/room';
import { roomLabel } from '@/features/life/copy';

import { ROOM_H, roomFrame, SLOT_ITEMS, visitorSpots } from '../room';
import { composeFrame, type SceneName, SCENES } from '../sprites';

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

const NOTHING: RoomLife = { visitors: [], desk: 0, props: [] };
const EVERYTHING: RoomLife = {
  visitors: ['cat', 'friend', 'bird'],
  desk: 2,
  props: ['reading', 'guitar', 'training', 'painting'],
};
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

  it.each(scenes)('adds nothing to the %s room for a life with nothing in it', (scene) => {
    const john = SCENES[scene][0];
    expect(grid(roomFrame(john, FULL, SIZE, { life: NOTHING, activity: scene }))).toBe(
      grid(roomFrame(john, FULL, SIZE)),
    );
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
});
