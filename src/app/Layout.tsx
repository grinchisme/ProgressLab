import React from "react";
import { Outlet } from "react-router";
import { MotionConfig } from "motion/react";
import { TabBar } from "./components/TabBar";
import { useTelegramTheme } from "./telegram-theme";
import { useUISettingsStore } from "@/shared/model/uiSettingsStore";

export const Layout: React.FC = () => {
  const theme = useTelegramTheme();
  const reduceMotion = useUISettingsStore((s) => s.reduceMotion);

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>
      <div
        style={{ backgroundColor: theme.bgColor }}
        className={`min-h-screen ${reduceMotion ? "no-motion" : ""}`}
      >
        <Outlet />
        <TabBar />
      </div>
    </MotionConfig>
  );
};
