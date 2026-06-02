import { useEffect, useState } from "react";
import { Card } from "../../../shared/ui/card/Card";
import { useTheme } from "../../../shared/hooks/useTheme";
import { useUserStore } from "../model/store";
import {
  getUserProfile,
  updateUserProfile,
  UserProfile,
} from "../api/userProfileApi";
import { useHapticFeedback, useTelegram } from "../../../shared/hooks/useTelegram";
import { Loader } from "../../../app/components/ui/Loader";

type SexOption = UserProfile["sex"];

export const UserProfileCard = () => {
  const theme = useTheme();
  const { notification } = useHapticFeedback();
  const { isTelegram } = useTelegram();
  const telegramId = useUserStore((state) => state.telegramId);

  const [sex, setSex] = useState<SexOption>(null);
  const [age, setAge] = useState<number | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [weight, setWeight] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!telegramId) return;

    const load = async () => {
      setIsLoading(true);
      try {
        const data = await getUserProfile(telegramId);
        if (!data) return;
        setSex(data.sex ?? null);
        setAge(data.age ?? null);
        setHeight(data.height ?? null);
        setWeight(data.weight ?? null);
      } catch {
        // ignore load errors for now
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [telegramId]);

  const handleSave = async () => {
    if (!telegramId || isSaving) return;
    setIsSaving(true);

    try {
      await updateUserProfile({
        telegramId,
        sex,
        age,
        height,
        weight,
      });

      if (isTelegram) {
        notification("success");
      } else {
        alert("Данные сохранены");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const inputBaseStyle = {
    backgroundColor: theme.secondaryBgColor,
    color: theme.textColor,
  };

  if (isLoading) {
    return <Loader fullScreen size="lg" />;
  }

  return (
    <Card className="p-5 rounded-2xl mb-4">
      <h3
        style={{ color: theme.textColor }}
        className="text-lg font-semibold mb-4"
      >
        Личная информация
      </h3>

      <div className="space-y-4">
        <div className="space-y-2">
          <label
            className="text-sm font-medium"
            style={{ color: theme.subtitleTextColor }}
          >
            Пол
          </label>
          <select
            value={sex ?? ""}
            onChange={(event) =>
              setSex((event.target.value || null) as SexOption)
            }
            className="w-full rounded-xl px-3 py-2 text-sm outline-none"
            style={inputBaseStyle}
          >
            <option value="">Не указано</option>
            <option value="male">male</option>
            <option value="female">female</option>
          </select>
        </div>

        <div className="space-y-2">
          <label
            className="text-sm font-medium"
            style={{ color: theme.subtitleTextColor }}
          >
            Возраст
          </label>
          <input
            type="number"
            value={age ?? ""}
            onChange={(event) =>
              setAge(event.target.value === "" ? null : Number(event.target.value))
            }
            className="w-full rounded-xl px-3 py-2 text-sm outline-none"
            placeholder="Не указано"
            style={inputBaseStyle}
          />
        </div>

        <div className="space-y-2">
          <label
            className="text-sm font-medium"
            style={{ color: theme.subtitleTextColor }}
          >
            Рост (см)
          </label>
          <input
            type="number"
            value={height ?? ""}
            onChange={(event) =>
              setHeight(
                event.target.value === "" ? null : Number(event.target.value),
              )
            }
            className="w-full rounded-xl px-3 py-2 text-sm outline-none"
            placeholder="Не указано"
            style={inputBaseStyle}
          />
        </div>

        <div className="space-y-2">
          <label
            className="text-sm font-medium"
            style={{ color: theme.subtitleTextColor }}
          >
            Вес (кг)
          </label>
          <input
            type="number"
            value={weight ?? ""}
            onChange={(event) =>
              setWeight(
                event.target.value === "" ? null : Number(event.target.value),
              )
            }
            className="w-full rounded-xl px-3 py-2 text-sm outline-none"
            placeholder="Не указано"
            style={inputBaseStyle}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={isSaving || !telegramId}
        className="w-full mt-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
        style={{
          backgroundColor: theme.accentTextColor,
          color: theme.buttonTextColor,
          opacity: isSaving || !telegramId ? 0.7 : 1,
        }}
      >
        Сохранить
      </button>
    </Card>
  );
};
