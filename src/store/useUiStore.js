import { create } from 'zustand';

export const useUiStore = create((set) => ({
  /** Index of the active hero department (0–5). */
  heroIndex: 0,
  setHeroIndex: (heroIndex) => set((s) => (s.heroIndex === heroIndex ? s : { heroIndex })),
  /** true while the hero still sits under the navbar */
  overHero: false,
  setOverHero: (overHero) => set((s) => (s.overHero === overHero ? s : { overHero })),
  searchOpen: false,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
}));
