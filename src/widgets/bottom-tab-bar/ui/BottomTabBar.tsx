import { useNavigate, useLocation } from 'react-router';
import { Calendar, Home, BarChart3, User } from 'lucide-react';
import { useTheme } from '../../../shared/hooks/useTheme';

const tabs = [
  { path: '/calendar', icon: Calendar, label: 'Календарь' },
  { path: '/', icon: Home, label: 'Сегодня' },
  { path: '/analytics', icon: BarChart3, label: 'Аналитика' },
  { path: '/profile', icon: User, label: 'Профиль' },
];

export const BottomTabBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div
      className="fixed bottom-0 left-0 right-0 border-t"
      style={{
        backgroundColor: theme.sectionBgColor,
        borderColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
      }}
    >
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.path);

          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className="flex flex-col items-center justify-center flex-1 h-full gap-1 transition-transform active:scale-95"
              style={{
                color: active ? theme.buttonColor : theme.hintColor,
              }}
            >
              <Icon size={24} />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
