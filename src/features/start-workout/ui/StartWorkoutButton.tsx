import { Play } from "lucide-react";
import { Button } from "../../../shared/ui";
import { useStartWorkout } from "../model/useStartWorkout";
import { useTheme } from "../../../shared/hooks/useTheme";

export const StartWorkoutButton = () => {
  const { startWorkout } = useStartWorkout();
  const theme = useTheme();

  return (
    <Button
      variant="primary"
      size="lg"
      fullWidth
      icon={<Play size={20} />}
      onClick={() => startWorkout()}
      style={{
        backgroundColor: theme.buttonColor,
        color: theme.buttonTextColor,
        boxShadow: `0 10px 40px ${theme.buttonColor}40`,
        borderRadius: "1rem",
      }}
    >
      Начать тренировку
    </Button>
  );
};
