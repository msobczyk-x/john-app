import { useEffect } from 'react';
import { AppState } from 'react-native';

import { backend } from '@/backend';

/** Shorter visits (an accidental open) are not worth a row. */
const MIN_SESSION_MS = 1000;

/**
 * Records how long the app stays in the foreground. Time in john. itself is a
 * validation metric: the app should be glanced at, not lived in.
 */
export function useAppSessions() {
  useEffect(() => {
    let start: number | null = AppState.currentState === 'active' ? Date.now() : null;
    const close = () => {
      if (start === null) return;
      const end = Date.now();
      if (end - start >= MIN_SESSION_MS) {
        backend()
          .appSessions.insert({ start, end })
          .catch((error) => console.warn('Session not recorded', error));
      }
      start = null;
    };
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') start ??= Date.now();
      else close();
    });
    return () => {
      close();
      sub.remove();
    };
  }, []);
}
