import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
}

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  close: () => void;
  initData?: string;
  initDataUnsafe?: {
    user?: TelegramUser;
  };
  themeParams: Record<string, string>;
  colorScheme: 'light' | 'dark';
  MainButton: {
    show: () => void;
    hide: () => void;
    setText: (text: string) => void;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
  };
  BackButton: {
    show: () => void;
    hide: () => void;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
  };
  HapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

type TelegramContextValue = {
  isTelegram: boolean;
  user: TelegramUser | null;
  initData: string;
  webApp: TelegramWebApp | null;
};

const TelegramContext = createContext<TelegramContextValue | undefined>(undefined);

type TelegramProviderProps = {
  children: ReactNode;
};

export const TelegramProvider = ({ children }: TelegramProviderProps) => {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null);
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [initData, setInitData] = useState("");
  const [isTelegram, setIsTelegram] = useState(false);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;

    if (!tg) {
      return;
    }

    tg.ready();
    tg.expand();

    setWebApp(tg);
    setUser(tg.initDataUnsafe?.user ?? null);
    setInitData(tg.initData ?? "");
    setIsTelegram(true);
  }, []);

  const value = useMemo(
    () => ({ isTelegram, user, initData, webApp }),
    [initData, isTelegram, user, webApp],
  );

  return <TelegramContext.Provider value={value}>{children}</TelegramContext.Provider>;
};

export const useTelegram = () => {
  const context = useContext(TelegramContext);

  if (!context) {
    throw new Error("useTelegram must be used within a TelegramProvider");
  }

  return context;
};

export const useHapticFeedback = () => {
  const { webApp } = useTelegram();

  const impact = (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'medium') => {
    webApp?.HapticFeedback?.impactOccurred(style);
  };

  const notification = (type: 'error' | 'success' | 'warning') => {
    webApp?.HapticFeedback?.notificationOccurred(type);
  };

  const selection = () => {
    webApp?.HapticFeedback?.selectionChanged();
  };

  return {
    impact,
    notification,
    selection,
  };
};
