import { ReactNode } from "react";
import { TelegramThemeProvider } from "../shared/hooks/useTheme";
import { TelegramProvider } from "../shared/hooks/useTelegram";
import { WorkoutStoreProvider } from "../entities/workout/model/store";

interface ProvidersProps {
  children: ReactNode;
}

export const Providers = ({ children }: ProvidersProps) => {
  return (
    <TelegramProvider>
      <TelegramThemeProvider>
        <WorkoutStoreProvider>
          {children}
        </WorkoutStoreProvider>
      </TelegramThemeProvider>
    </TelegramProvider>
  );
};
