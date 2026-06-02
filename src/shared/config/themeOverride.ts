import { create } from "zustand";

export type ThemeMode = "telegram" | "light" | "dark";

interface ThemeOverrideState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeOverrideStore = create<ThemeOverrideState>((set) => ({
  mode: "telegram",
  setMode: (mode) => set({ mode }),
}));
