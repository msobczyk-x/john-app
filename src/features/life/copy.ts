import type { Mood } from '@/domain/life/happiness';
import { BLOCK_LABEL, type JohnActivity, type LifeBlock } from '@/domain/life/schedule';
import { formatClock } from '@/domain/life/shield';

export const STATUS: Record<JohnActivity, string> = {
  coffee: 'John is having his morning coffee',
  working: 'John is working',
  reading: 'John is reading',
  guitar: 'John is playing guitar',
  training: 'John is working out',
  painting: 'John is painting',
  sleeping: 'John is asleep',
  idle: 'John is taking it easy',
  vacation: 'John is on vacation',
};

export function blockLine(block: LifeBlock | null): string {
  if (!block) return 'Free time';
  return `${BLOCK_LABEL[block.kind]} · until ${formatClock(block.end)}`;
}

export function formatCoins(n: number): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export function formatMinutes(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export const MOOD_LABEL: Record<Mood, string> = {
  content: 'Content',
  happy: 'Happy',
  glowing: 'Glowing',
};

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** A story day (YYYY-MM-DD) as "Monday, Nov 2". */
export function formatStoryDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}
