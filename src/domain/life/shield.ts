import type { FrictionMode } from '../groups/types';
import type { ClockTime } from '../time';
import { activityFor, BLOCK_LABEL, type JohnActivity, type LifeBlock } from './schedule';

export type ShieldCopy = {
  title: string;
  subtitle: string;
  primary: string;
  secondary: string;
  /** Path of John's frame inside the App Group container. */
  image: string;
};

const TITLE: Record<JohnActivity, string> = {
  working: 'John is working. Let him finish.',
  reading: 'John is getting to the good part.',
  guitar: 'John is practicing his favorite song.',
  sleeping: 'John is sleeping. Time to rest?',
  training: 'John is getting stronger.',
  painting: 'John is working on something beautiful.',
  gardening: 'John is tending his plants.',
  coffee: 'John is having his morning coffee.',
  idle: 'John is enjoying some quiet time.',
  vacation: 'John is on vacation.',
};

const PRIMARY: Record<JohnActivity, string> = {
  working: 'Let him work',
  sleeping: 'Let him sleep',
  reading: 'Let him read',
  guitar: 'Let him play',
  training: 'Let him train',
  painting: 'Let him paint',
  gardening: 'Let him garden',
  coffee: 'Let him be',
  idle: 'Let him be',
  vacation: 'Let him relax',
};

export function shieldImagePath(activity: JohnActivity): string {
  return `john/${activity}.png`;
}

export function formatClock({ hour, minute }: ClockTime): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function secondary(friction: FrictionMode): string {
  return friction === 'hard' ? 'Locked for today' : 'I need access';
}

/** Shield for a blocking day block: John doing that block's activity until it ends. */
export function blockShield(block: LifeBlock, friction: FrictionMode): ShieldCopy {
  const activity = activityFor(block);
  return {
    title: TITLE[activity],
    subtitle: `${BLOCK_LABEL[block.kind]} ends at ${formatClock(block.end)}.`,
    primary: PRIMARY[activity],
    secondary: secondary(friction),
    image: shieldImagePath(activity),
  };
}

/** Shield once the free-time daily limit is used up: John is busy with his hobby. */
export function limitShield(blocks: LifeBlock[], friction: FrictionMode): ShieldCopy {
  const activity = activityFor(blocks.find((b) => b.kind === 'hobby') ?? null);
  const shown = activity === 'idle' ? 'reading' : activity;
  return {
    title: TITLE[shown],
    subtitle: "Today's free screen time is used up. He'd love some company offline.",
    primary: PRIMARY[shown],
    secondary: secondary(friction),
    image: shieldImagePath(shown),
  };
}
