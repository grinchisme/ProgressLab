import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../../../shared/hooks/useTheme";
import { Button, Input } from "../../../shared/ui";
import { useAddExercise } from "../model/useAddExercise";
import { ANIMATION } from "../../../shared/config/constants";

interface AddExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddExerciseModal = ({
  isOpen,
  onClose,
}: AddExerciseModalProps) => {
  const theme = useTheme();
  const { addExercise } = useAddExercise();
  const [name, setName] = useState("");

  const handleAdd = () => {
    if (!name.trim()) return;
    addExercise(name);
    setName("");
    onClose();
  };

  const handleClose = () => {
    setName("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{
            backgroundColor: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(4px)",
          }}
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={ANIMATION.SPRING.STIFF}
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-3xl px-6 pt-4 pb-8 overflow-y-auto"
            style={{
              height: "75vh",
              backgroundColor: theme.sectionBgColor,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              boxShadow: `0 -10px 40px ${theme.accentTextColor}20`,
            }}
          >
            {/* Drag handle */}
            <div
              className="w-12 h-1.5 rounded-full mx-auto mb-6"
              style={{ backgroundColor: theme.hintColor }}
            />

            <h2
              style={{ color: theme.textColor }}
              className="text-xl font-bold mb-6 text-center"
            >
              Добавить упражнение
            </h2>

            <Input
              label="Название упражнения"
              placeholder="Например: Жим лежа"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
              }}
            />

            <div className="flex gap-3 mt-8">
              <Button variant="secondary" fullWidth onClick={handleClose}>
                Отмена
              </Button>

              <Button
                variant="primary"
                fullWidth
                onClick={handleAdd}
                disabled={!name.trim()}
              >
                Добавить
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
