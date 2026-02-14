// ============================================================
// Theme Store — Zustand (Dark Mode)
// ============================================================
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeState } from '@/types';

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      isDark: false,
      toggleTheme: () =>
        set((state) => {
          const newDark = !state.isDark;
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', newDark);
          }
          return { isDark: newDark };
        }),
    }),
    { name: 'rideshare-theme' }
  )
);
