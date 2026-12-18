import { allLayers, composeFrame, PALETTE, SCENES } from '../../ui/pixel/sprites';
import { DEFAULT_DAY, type JohnActivity } from '../life/schedule';
import { blockShield, limitShield } from '../life/shield';

describe('shield copy', () => {
  it('shows John working until the block ends', () => {
    const work = DEFAULT_DAY.find((b) => b.kind === 'work')!;
    expect(blockShield(work, 'soft')).toEqual({
      title: 'John is working. Let him finish.',
      subtitle: 'Work ends at 17:00.',
      primary: 'Let him work',
      secondary: 'I need access',
      image: 'john/working.png',
    });
  });

  it('names the gardening hobby on the shield', () => {
    const garden = DEFAULT_DAY.find((b) => b.kind === 'hobby')!;
    expect(blockShield({ ...garden, hobby: 'gardening' }, 'soft')).toMatchObject({
      title: 'John is tending his plants.',
      primary: 'Let him garden',
      image: 'john/gardening.png',
    });
  });

  it('locks the secondary button in hard mode', () => {
    const sleep = DEFAULT_DAY.find((b) => b.kind === 'sleep')!;
    expect(blockShield(sleep, 'hard')).toMatchObject({
      title: 'John is sleeping. Time to rest?',
      subtitle: 'Sleep ends at 07:00.',
      secondary: 'Locked for today',
    });
  });

  it('uses the hobby for the free-time limit', () => {
    expect(limitShield(DEFAULT_DAY, 'soft').image).toBe('john/reading.png');
    expect(limitShield([], 'soft').image).toBe('john/reading.png');
  });
});

describe('sprites', () => {
  it('has a scene for every activity', () => {
    const activities: JohnActivity[] = [
      'coffee',
      'working',
      'reading',
      'guitar',
      'training',
      'painting',
      'gardening',
      'sleeping',
      'idle',
      'vacation',
    ];
    expect(Object.keys(SCENES).sort()).toEqual([...activities].sort());
  });

  it('uses rectangular sprites and known colors only', () => {
    for (const { sprite } of allLayers()) {
      const width = sprite[0].length;
      for (const row of sprite) {
        expect(row).toHaveLength(width);
        for (const ch of row) if (ch !== '.') expect(PALETTE).toHaveProperty(ch);
      }
    }
  });

  it('keeps every frame inside the scene', () => {
    for (const { sprite, x, y } of allLayers()) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + sprite[0].length).toBeLessThanOrEqual(32);
      expect(y + sprite.length).toBeLessThanOrEqual(32);
    }
    expect(composeFrame(SCENES.working[0]).flat().filter(Boolean).length).toBeGreaterThan(200);
  });
});
