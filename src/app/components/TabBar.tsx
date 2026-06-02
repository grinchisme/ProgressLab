import React from "react";
import { Link, useLocation } from "react-router";
import { Calendar, Home, TrendingUp, User } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "../../shared/hooks/useTheme";

interface TabItem {
  path: string;
  icon: React.ReactNode;
  label: string;
}

const tabs: TabItem[] = [
  { path: "/calendar", icon: <Calendar size={18} />, label: "Календарь" },
  { path: "/", icon: <Home size={18} />, label: "Сегодня" },
  { path: "/analytics", icon: <TrendingUp size={18} />, label: "Аналитика" },
  { path: "/profile", icon: <User size={18} />, label: "Профиль" },
];

export const TabBar: React.FC = () => {
  const location = useLocation();
  const theme = useTheme();

  return (
    <div className="fixed bottom-4 left-0 right-0 flex justify-center z-50 safe-area-bottom pointer-events-none">
      <div
        className="relative flex items-center gap-1 px-2 py-1.5 rounded-full pointer-events-auto"
        style={{
          backgroundColor: theme.sectionBgColor,
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          border: `1px solid ${theme.secondaryBgColor}`,
        }}
      >
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;

          return (
            <Link
              key={tab.path}
              to={tab.path}
              className="relative flex flex-col items-center justify-center px-3 py-1.5 rounded-full"
            >
              {isActive && (
                <motion.div
                  layoutId="active-pill"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  className="absolute inset-0 rounded-full"
                  style={{
                    backgroundColor: theme.accentTextColor,
                  }}
                />
              )}

              <motion.div
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.1 }}
                className="relative flex flex-col items-center"
                style={{
                  color: isActive ? theme.buttonTextColor : theme.hintColor,
                }}
              >
                {tab.icon}
                <span className="mt-0.5 text-[10px] font-medium leading-none">
                  {tab.label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
