import { create } from 'zustand';

type RuntimeState = {
  /** Wall clock captured at the last refresh; render code reads this instead of Date.now(). */
  now: number;
  syncError: string | null;
  tick: () => void;
  setSyncError: (error: string | null) => void;
};

export const useRuntimeStore = create<RuntimeState>()((set) => ({
  now: Date.now(),
  syncError: null,
  tick: () => set({ now: Date.now() }),
  setSyncError: (syncError) => set({ syncError }),
}));
