import { AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../../hooks/useTheme";
import { createPortal } from "react-dom";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export const ConfirmModal = ({
  open,
  title,
  description,
  confirmText = "Подтвердить",
  cancelText = "Отмена",
  onConfirm,
  onCancel,
  destructive = false,
}: ConfirmModalProps) => {
  const theme = useTheme();

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 flex items-center justify-center p-4"
          style={{
          backgroundColor: `${theme.textColor}66`,
            backdropFilter: "blur(6px)",
            zIndex: 9999,
            pointerEvents: "auto",
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onCancel();
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-sm rounded-2xl p-5 shadow-xl"
            style={{
              backgroundColor: theme.sectionBgColor,
              border: `1px solid ${theme.secondaryBgColor}`,
              color: theme.textColor,
              zIndex: 10000,
              pointerEvents: "auto",
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="size-10 rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: destructive
                  ? `${theme.destructiveTextColor}26`
                  : theme.secondaryBgColor,
                color: destructive
                  ? theme.destructiveTextColor
                  : theme.textColor,
                }}
              >
                <AlertTriangle size={20} />
              </div>
              <div className="flex-1">
                <div className="text-lg font-semibold">{title}</div>
                {description && (
                  <div
                    className="text-sm mt-1"
                    style={{ color: theme.subtitleTextColor }}
                  >
                    {description}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
                style={{
                  backgroundColor: theme.secondaryBgColor,
                  color: theme.textColor,
                }}
              >
                {cancelText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                style={{
                backgroundColor: destructive
                  ? theme.destructiveTextColor
                  : theme.buttonColor,
                color: theme.buttonTextColor,
                }}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
