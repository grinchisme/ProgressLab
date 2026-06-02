import { create } from "zustand";

type UISettingsState = {
  reduceMotion: boolean;
  toggleReduceMotion: () => void;
};

const getInitialReduceMotion = () => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("reduce-motion") === "true";
};

export const useUISettingsStore = create<UISettingsState>((set) => ({
  reduceMotion: getInitialReduceMotion(),
  toggleReduceMotion: () =>
    set((state) => {
      const next = !state.reduceMotion;
      localStorage.setItem("reduce-motion", String(next));
      return { reduceMotion: next };
    }),
}));
