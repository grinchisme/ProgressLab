import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { useTheme } from "../../../shared/hooks/useTheme";
import { Card } from "../../../shared/ui/card/Card";
import { useThemeOverrideStore } from "../../../shared/config/themeOverride";
import { Switch } from "../../../app/components/ui/switch";
import { useUISettingsStore } from "../../../shared/model/uiSettingsStore";
import { UserProfileCard } from "../../../entities/user/ui/UserProfileCard";

export const SettingsPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const mode = useThemeOverrideStore((state) => state.mode);
  const setMode = useThemeOverrideStore((state) => state.setMode);
  const reduceMotion = useUISettingsStore((state) => state.reduceMotion);
  const toggleReduceMotion = useUISettingsStore(
    (state) => state.toggleReduceMotion,
  );
  const isDark = mode === "dark";
  const isTelegram = mode === "telegram";

  return (
    <div
      className="min-h-screen pb-24 p-4"
      style={{ backgroundColor: theme.bgColor }}
    >
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-1 flex items-center justify-center transition active:scale-95"
          style={{
            color: theme.textColor,
          }}
        >
          <ArrowLeft size={18} />
        </button>

        <h1 className="text-2xl font-bold" style={{ color: theme.textColor }}>
          Настройки
        </h1>
      </div>

      <UserProfileCard />

      <Card className="p-5 rounded-2xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div
              className="text-base font-semibold"
              style={{ color: theme.textColor }}
            >
              Тема приложения
            </div>
            <div
              className="text-sm mt-1"
              style={{ color: theme.subtitleTextColor }}
            >
              Переключение между светлой и темной темой
            </div>
          </div>

          <Switch
            checked={isDark}
            onCheckedChange={(checked) => setMode(checked ? "dark" : "light")}
            aria-label="Toggle theme"
          />
        </div>

        {!isTelegram && (
          <button
            type="button"
            onClick={() => setMode("telegram")}
            className="mt-4 text-sm font-medium transition-colors"
            style={{ color: theme.accentTextColor }}
          >
            Использовать тему Telegram
          </button>
        )}
      </Card>

      <Card className="p-5 rounded-2xl mt-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div
              className="text-base font-semibold"
              style={{ color: theme.textColor }}
            >
              Анимации
            </div>
            <div
              className="text-sm mt-1"
              style={{ color: theme.subtitleTextColor }}
            >
              Отключить анимации интерфейса
            </div>
          </div>

          <Switch checked={reduceMotion} onCheckedChange={toggleReduceMotion} />
        </div>
      </Card>
    </div>
  );
};
