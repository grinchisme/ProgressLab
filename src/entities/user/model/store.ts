import { create } from "zustand";
import { DEV_AUTH_ENABLED, DEV_TELEGRAM_ID } from "../../../shared/config/dev";

type UserState = {
  telegramId: number | null;
  firstName: string | null;
  username: string | null;
  isInitialized: boolean;
  setUser: (user: {
    telegramId: number;
    firstName: string;
    username?: string;
  }) => void;
};

export const useUserStore = create<UserState>((set) => ({
  telegramId: DEV_AUTH_ENABLED ? DEV_TELEGRAM_ID : null,
  firstName: DEV_AUTH_ENABLED ? "Dev User" : null,
  username: DEV_AUTH_ENABLED ? "dev" : null,
  isInitialized: DEV_AUTH_ENABLED,

  setUser: ({ telegramId, firstName, username }) => {
    set({
      telegramId,
      firstName,
      username: username ?? null,
      isInitialized: true,
    });
  },
}));
