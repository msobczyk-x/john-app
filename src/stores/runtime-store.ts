import { create } from 'zustand';

type RuntimeState = {
  /** Bumped after every native import so screens re-read SQLite. */
  eventsVersion: number;
  /** Wall clock captured at the last import; render code reads this instead of Date.now(). */
  now: number;
  syncError: string | null;
  /** Bumped after an unlock is recorded, so XP costs show up at once. */
  unlockVersion: number;
  bumpUnlocks: () => void;
  bumpEvents: () => void;
  setSyncError: (error: string | null) => void;
};

export const useRuntimeStore = create<RuntimeState>()((set) => ({
  eventsVersion: 0,
  now: Date.now(),
  syncError: null,
  unlockVersion: 0,
  bumpUnlocks: () => set((s) => ({ unlockVersion: s.unlockVersion + 1 })),
  bumpEvents: () => set((s) => ({ eventsVersion: s.eventsVersion + 1, now: Date.now() })),
  setSyncError: (syncError) => set({ syncError }),
}));
