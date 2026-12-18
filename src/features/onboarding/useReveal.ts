import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** How long John "types" before each line appears. */
const TYPING_MS = 900;

/**
 * How many of `lines` are shown: the leading lines already revealed, one more
 * every TYPING_MS, or all at once when `instant` (Reduce Motion). Lines are
 * tracked by text, so a reply added after one was removed still waits its
 * turn. Each line is announced to VoiceOver once, as John's, when it appears.
 */
export function useReveal(lines: readonly string[], instant: boolean): number {
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());
  const pending = instant ? -1 : lines.findIndex((l) => !revealed.has(l));
  const next = pending === -1 ? null : lines[pending];

  useEffect(() => {
    if (next === null) return;
    const id = setTimeout(() => {
      setRevealed((r) => new Set(r).add(next));
      AccessibilityInfo.announceForAccessibility(`John: ${next}`);
    }, TYPING_MS);
    return () => clearTimeout(id);
  }, [next]);

  return pending === -1 ? lines.length : pending;
}
