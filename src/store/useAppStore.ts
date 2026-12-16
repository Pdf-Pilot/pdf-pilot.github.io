import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark';
export type LanguageCode = 'en' | 'hi';

export interface RecentFileEntry {
  name: string;
  size: number;
  usedAt: number;
  toolId: string;
}

export interface SplitMergePreset {
  id: string;
  name: string;
  type: 'split-every-n' | 'split-ranges' | 'merge-order' | 'extract-ranges';
  value: string;
  createdAt: number;
}

interface AppState {
  theme: ThemeMode;
  language: LanguageCode;
  recentFiles: RecentFileEntry[];
  recentTools: string[];
  presets: SplitMergePreset[];
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (lang: LanguageCode) => void;
  recordRecentFile: (name: string, size: number, toolId: string) => void;
  clearRecentFiles: () => void;
  recordRecentTool: (toolId: string) => void;
  addPreset: (preset: Omit<SplitMergePreset, 'id' | 'createdAt'>) => void;
  removePreset: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme:
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light',
      language: 'en',
      recentFiles: [],
      recentTools: [],
      presets: [
        {
          id: 'default-every-1',
          name: 'Burst Every Page (1 page each)',
          type: 'split-every-n',
          value: '1',
          createdAt: 1700000000000,
        },
        {
          id: 'default-first-5',
          name: 'Extract First 5 Pages',
          type: 'extract-ranges',
          value: '1-5',
          createdAt: 1700000000001,
        },
      ],
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setLanguage: (language) => set({ language }),
      recordRecentFile: (name, size, toolId) =>
        set((state) => {
          const filtered = state.recentFiles.filter(
            (item) => !(item.name === name && item.toolId === toolId)
          );
          return {
            recentFiles: [
              { name, size, toolId, usedAt: Date.now() },
              ...filtered,
            ].slice(0, 15),
          };
        }),
      clearRecentFiles: () => set({ recentFiles: [] }),
      recordRecentTool: (toolId) =>
        set((state) => ({
          recentTools: [
            toolId,
            ...state.recentTools.filter((id) => id !== toolId),
          ].slice(0, 8),
        })),
      addPreset: (preset) =>
        set((state) => ({
          presets: [
            {
              ...preset,
              id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              createdAt: Date.now(),
            },
            ...state.presets,
          ],
        })),
      removePreset: (id) =>
        set((state) => ({
          presets: state.presets.filter((p) => p.id !== id),
        })),
    }),
    {
      name: 'pdf-toolkit-storage-v1',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        recentFiles: state.recentFiles,
        recentTools: state.recentTools,
        presets: state.presets,
      }),
    }
  )
);
