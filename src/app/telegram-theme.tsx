import React, { createContext, useContext, useEffect, useState } from 'react';

interface TelegramTheme {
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
  bgColor: '#ffffff',
  textColor: '#000000',
  hintColor: '#999999',
  linkColor: '#2481cc',
  buttonColor: '#2481cc',
  buttonTextColor: '#ffffff',
  secondaryBgColor: '#f4f4f5',
  headerBgColor: '#ffffff',
  accentTextColor: '#2481cc',
  sectionBgColor: '#ffffff',
  sectionHeaderTextColor: '#6d6d72',
  subtitleTextColor: '#999999',
  destructiveTextColor: '#ff3b30',
  isDark: false,
};

const defaultDarkTheme: TelegramTheme = {
  bgColor: '#18222d',
  textColor: '#ffffff',
  hintColor: '#7f8c99',
  linkColor: '#5eb3f8',
  buttonColor: '#5eb3f8',
  buttonTextColor: '#ffffff',
  secondaryBgColor: '#131e29',
  headerBgColor: '#18222d',
  accentTextColor: '#5eb3f8',
  sectionBgColor: '#1f2c38',
  sectionHeaderTextColor: '#7f8c99',
  subtitleTextColor: '#7f8c99',
  destructiveTextColor: '#ff4747',
  isDark: true,
};

const TelegramThemeContext = createContext<TelegramTheme>(defaultLightTheme);

export const useTelegramTheme = () => useContext(TelegramThemeContext);

interface TelegramThemeProviderProps {
  children: React.ReactNode;
}

export const TelegramThemeProvider: React.FC<TelegramThemeProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<TelegramTheme>(defaultLightTheme);

  useEffect(() => {
    // Check if running in Telegram WebApp
    const tg = (window as any).Telegram?.WebApp;
    
    if (tg) {
      tg.ready();
      tg.expand();
      
      const themeParams = tg.themeParams;
      const colorScheme = tg.colorScheme || 'light';
      
      const telegramTheme: TelegramTheme = {
        bgColor: themeParams.bg_color || (colorScheme === 'dark' ? defaultDarkTheme.bgColor : defaultLightTheme.bgColor),
        textColor: themeParams.text_color || (colorScheme === 'dark' ? defaultDarkTheme.textColor : defaultLightTheme.textColor),
        hintColor: themeParams.hint_color || (colorScheme === 'dark' ? defaultDarkTheme.hintColor : defaultLightTheme.hintColor),
        linkColor: themeParams.link_color || (colorScheme === 'dark' ? defaultDarkTheme.linkColor : defaultLightTheme.linkColor),
        buttonColor: themeParams.button_color || (colorScheme === 'dark' ? defaultDarkTheme.buttonColor : defaultLightTheme.buttonColor),
        buttonTextColor: themeParams.button_text_color || (colorScheme === 'dark' ? defaultDarkTheme.buttonTextColor : defaultLightTheme.buttonTextColor),
        secondaryBgColor: themeParams.secondary_bg_color || (colorScheme === 'dark' ? defaultDarkTheme.secondaryBgColor : defaultLightTheme.secondaryBgColor),
        headerBgColor: themeParams.header_bg_color || (colorScheme === 'dark' ? defaultDarkTheme.headerBgColor : defaultLightTheme.headerBgColor),
        accentTextColor: themeParams.accent_text_color || (colorScheme === 'dark' ? defaultDarkTheme.accentTextColor : defaultLightTheme.accentTextColor),
        sectionBgColor: themeParams.section_bg_color || (colorScheme === 'dark' ? defaultDarkTheme.sectionBgColor : defaultLightTheme.sectionBgColor),
        sectionHeaderTextColor: themeParams.section_header_text_color || (colorScheme === 'dark' ? defaultDarkTheme.sectionHeaderTextColor : defaultLightTheme.sectionHeaderTextColor),
        subtitleTextColor: themeParams.subtitle_text_color || (colorScheme === 'dark' ? defaultDarkTheme.subtitleTextColor : defaultLightTheme.subtitleTextColor),
        destructiveTextColor: themeParams.destructive_text_color || (colorScheme === 'dark' ? defaultDarkTheme.destructiveTextColor : defaultLightTheme.destructiveTextColor),
        isDark: colorScheme === 'dark',
      };
      
      setTheme(telegramTheme);
      
      // Apply theme to CSS variables
      document.documentElement.style.setProperty('--tg-theme-bg-color', telegramTheme.bgColor);
      document.documentElement.style.setProperty('--tg-theme-text-color', telegramTheme.textColor);
      document.documentElement.style.setProperty('--tg-theme-hint-color', telegramTheme.hintColor);
      document.documentElement.style.setProperty('--tg-theme-link-color', telegramTheme.linkColor);
      document.documentElement.style.setProperty('--tg-theme-button-color', telegramTheme.buttonColor);
      document.documentElement.style.setProperty('--tg-theme-button-text-color', telegramTheme.buttonTextColor);
      document.documentElement.style.setProperty('--tg-theme-secondary-bg-color', telegramTheme.secondaryBgColor);
      document.documentElement.style.setProperty('--tg-theme-header-bg-color', telegramTheme.headerBgColor);
      document.documentElement.style.setProperty('--tg-theme-accent-text-color', telegramTheme.accentTextColor);
      document.documentElement.style.setProperty('--tg-theme-section-bg-color', telegramTheme.sectionBgColor);
      document.documentElement.style.setProperty('--tg-theme-section-header-text-color', telegramTheme.sectionHeaderTextColor);
      document.documentElement.style.setProperty('--tg-theme-subtitle-text-color', telegramTheme.subtitleTextColor);
      document.documentElement.style.setProperty('--tg-theme-destructive-text-color', telegramTheme.destructiveTextColor);
    } else {
      // Default to light theme for development
      const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(isDarkMode ? defaultDarkTheme : defaultLightTheme);
      
      const currentTheme = isDarkMode ? defaultDarkTheme : defaultLightTheme;
      document.documentElement.style.setProperty('--tg-theme-bg-color', currentTheme.bgColor);
      document.documentElement.style.setProperty('--tg-theme-text-color', currentTheme.textColor);
      document.documentElement.style.setProperty('--tg-theme-hint-color', currentTheme.hintColor);
      document.documentElement.style.setProperty('--tg-theme-link-color', currentTheme.linkColor);
      document.documentElement.style.setProperty('--tg-theme-button-color', currentTheme.buttonColor);
      document.documentElement.style.setProperty('--tg-theme-button-text-color', currentTheme.buttonTextColor);
      document.documentElement.style.setProperty('--tg-theme-secondary-bg-color', currentTheme.secondaryBgColor);
      document.documentElement.style.setProperty('--tg-theme-header-bg-color', currentTheme.headerBgColor);
      document.documentElement.style.setProperty('--tg-theme-accent-text-color', currentTheme.accentTextColor);
      document.documentElement.style.setProperty('--tg-theme-section-bg-color', currentTheme.sectionBgColor);
      document.documentElement.style.setProperty('--tg-theme-section-header-text-color', currentTheme.sectionHeaderTextColor);
      document.documentElement.style.setProperty('--tg-theme-subtitle-text-color', currentTheme.subtitleTextColor);
      document.documentElement.style.setProperty('--tg-theme-destructive-text-color', currentTheme.destructiveTextColor);
    }
  }, []);

  return (
    <TelegramThemeContext.Provider value={theme}>
      {children}
    </TelegramThemeContext.Provider>
  );
};
