import { useEffect, useRef } from 'react';
import { useTelegram } from '../../shared/hooks/useTelegram';
import { useUserStore } from '../../entities/user';
import { upsertUser } from '../../entities/user/api/userApi';

export const useInitUser = () => {
  const { isTelegram, user } = useTelegram();
  const isInitialized = useUserStore((state) => state.isInitialized);
  const setUser = useUserStore((state) => state.setUser);
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (hasRunRef.current) {
      return;
    }

    if (!isTelegram || !user || isInitialized) {
      return;
    }

    hasRunRef.current = true;
    setUser({
      telegramId: user.id,
      firstName: user.first_name,
      username: user.username,
    });
    void upsertUser(user.id, user.first_name, user.username);
  }, [isInitialized, isTelegram, setUser, user]);
};
