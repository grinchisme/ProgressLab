import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useThemeOverrideStore } from "../config/themeOverride";

export interface TelegramTheme {
  bgColor: string;
  textColor: string;
  hintColor: string;
  linkColor: string;
  buttonColor: string;
  buttonTextColor: string;
  secondaryBgColor: string;
  headerBgColor: string;
  accentTextColor: string;
  sectionBgColor: string;
  sectionHeaderTextColor: string;
  subtitleTextColor: string;
  destructiveTextColor: string;
  isDark: boolean;
}

const defaultLightTheme: TelegramTheme = {
  bgColor: "#ffffff",
  textColor: "#000000",
  hintColor: "#999999",
  linkColor: "#2481cc",
  buttonColor: "#2481cc",
  buttonTextColor: "#ffffff",
  secondaryBgColor: "#f4f4f5",
  headerBgColor: "#ffffff",
  accentTextColor: "#2481cc",
  sectionBgColor: "#ffffff",
  sectionHeaderTextColor: "#6d6d72",
  subtitleTextColor: "#999999",
  destructiveTextColor: "#ff3b30",
  isDark: false,
};

const defaultDarkTheme: TelegramTheme = {
  bgColor: "#18222d",
  textColor: "#ffffff",
  hintColor: "#7f8c99",
  linkColor: "#5eb3f8",
  buttonColor: "#5eb3f8",
  buttonTextColor: "#ffffff",
  secondaryBgColor: "#131e29",
  headerBgColor: "#18222d",
  accentTextColor: "#5eb3f8",
  sectionBgColor: "#1f2c38",
  sectionHeaderTextColor: "#7f8c99",
  subtitleTextColor: "#7f8c99",
  destructiveTextColor: "#ff4747",
  isDark: true,
};

const TelegramThemeContext = createContext<TelegramTheme>(defaultLightTheme);

export const useTheme = () => {
  const baseTheme = useContext(TelegramThemeContext);
  const mode = useThemeOverrideStore((state) => state.mode);

  if (mode === "light") {
    return {
      ...baseTheme,
      bgColor: "#ffffff",
      textColor: "#000000",
      secondaryBgColor: "#f4f4f5",
      sectionBgColor: "#ffffff",
      subtitleTextColor: "#6b7280",
      buttonColor: "#111111",
      buttonTextColor: "#ffffff",
      accentTextColor: "#2563eb",
      destructiveTextColor: "#ef4444",
    };
  }

  if (mode === "dark") {
    return {
      ...baseTheme,
      bgColor: "#0f0f0f",
      textColor: "#ffffff",
      secondaryBgColor: "#1c1c1e",
      sectionBgColor: "#18181b",
      subtitleTextColor: "#9ca3af",
      buttonColor: "#ffffff",
      buttonTextColor: "#000000",
      accentTextColor: "#3b82f6",
      destructiveTextColor: "#ef4444",
    };
  }

  return baseTheme;
};

interface TelegramThemeProviderProps {
  children: ReactNode;
}

const applyThemeToCSSVariables = (theme: TelegramTheme) => {
  const root = document.documentElement;
  root.style.setProperty("--tg-theme-bg-color", theme.bgColor);
  root.style.setProperty("--tg-theme-text-color", theme.textColor);
  root.style.setProperty("--tg-theme-hint-color", theme.hintColor);
  root.style.setProperty("--tg-theme-link-color", theme.linkColor);
  root.style.setProperty("--tg-theme-button-color", theme.buttonColor);
  root.style.setProperty("--tg-theme-button-text-color", theme.buttonTextColor);
  root.style.setProperty(
    "--tg-theme-secondary-bg-color",
    theme.secondaryBgColor,
  );
  root.style.setProperty("--tg-theme-header-bg-color", theme.headerBgColor);
  root.style.setProperty("--tg-theme-accent-text-color", theme.accentTextColor);
  root.style.setProperty("--tg-theme-section-bg-color", theme.sectionBgColor);
  root.style.setProperty(
    "--tg-theme-section-header-text-color",
    theme.sectionHeaderTextColor,
  );
  root.style.setProperty(
    "--tg-theme-subtitle-text-color",
    theme.subtitleTextColor,
  );
  root.style.setProperty(
    "--tg-theme-destructive-text-color",
    theme.destructiveTextColor,
  );
};

export const TelegramThemeProvider = ({
  children,
}: TelegramThemeProviderProps) => {
  const [theme, setTheme] = useState<TelegramTheme>(defaultLightTheme);

  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;

    const applyTelegramTheme = () => {
      const themeParams = tg?.themeParams ?? {};
      const colorScheme = tg?.colorScheme ?? "light";

      const baseTheme =
        colorScheme === "dark" ? defaultDarkTheme : defaultLightTheme;

      const telegramTheme: TelegramTheme = {
        bgColor: themeParams.bg_color ?? baseTheme.bgColor,
        textColor: themeParams.text_color ?? baseTheme.textColor,
        hintColor: themeParams.hint_color ?? baseTheme.hintColor,
        linkColor: themeParams.link_color ?? baseTheme.linkColor,
        buttonColor: themeParams.button_color ?? baseTheme.buttonColor,
        buttonTextColor:
          themeParams.button_text_color ?? baseTheme.buttonTextColor,
        secondaryBgColor:
          themeParams.secondary_bg_color ?? baseTheme.secondaryBgColor,
        headerBgColor: themeParams.header_bg_color ?? baseTheme.headerBgColor,
        accentTextColor:
          themeParams.accent_text_color ?? baseTheme.accentTextColor,
        sectionBgColor:
          themeParams.section_bg_color ?? baseTheme.sectionBgColor,
        sectionHeaderTextColor:
          themeParams.section_header_text_color ??
          baseTheme.sectionHeaderTextColor,
        subtitleTextColor:
          themeParams.subtitle_text_color ?? baseTheme.subtitleTextColor,
        destructiveTextColor:
          themeParams.destructive_text_color ?? baseTheme.destructiveTextColor,
        isDark: colorScheme === "dark",
      };

      setTheme(telegramTheme);
      applyThemeToCSSVariables(telegramTheme);

      // 🔥 Sync dark class
      if (colorScheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };

    if (tg) {
      applyTelegramTheme();
      tg.onEvent("themeChanged", applyTelegramTheme);
    } else {
      applyTelegramTheme();
    }

    return () => {
      tg?.offEvent?.("themeChanged", applyTelegramTheme);
    };
  }, []);

  return (
    <TelegramThemeContext.Provider value={theme}>
      {children}
    </TelegramThemeContext.Provider>
  );
};
