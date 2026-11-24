import { createSqliteBackend } from './sqlite';
import type { Backend } from './types';

export type * from './types';

let instance: Backend | null = null;

/**
 * The app's single data backend. Swap the factory here (or inject one in
 * tests with `setBackend`) to move storage elsewhere.
 */
export function backend(): Backend {
  instance ??= createSqliteBackend();
  return instance;
}

export function setBackend(next: Backend) {
  instance = next;
}
