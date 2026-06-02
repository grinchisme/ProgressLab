import { useTheme } from "../../../shared/hooks/useTheme";
import { useUISettingsStore } from "../../../shared/model/uiSettingsStore";

interface LoaderProps {
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
}

const sizeMap = {
  sm: "w-5 h-5",
  md: "w-7 h-7",
  lg: "w-10 h-10",
};

export const Loader = ({ size = "md", fullScreen = false }: LoaderProps) => {
  const theme = useTheme();
  const reduceMotion = useUISettingsStore((state) => state.reduceMotion);

  const wrapperClassName = fullScreen
    ? "fixed inset-0 z-50 flex items-center justify-center"
    : "flex items-center justify-center w-full h-full";

  return (
    <div
      className={wrapperClassName}
      style={fullScreen ? { backgroundColor: theme.bgColor } : undefined}
    >
      <div className="loader">
        <div
          className={[
            sizeMap[size],
            "border-4 border-t-transparent rounded-full loader-animate",
          ].join(" ")}
          style={{
            borderColor: theme.buttonColor,
            borderTopColor: "transparent",
          }}
          aria-label="Loading"
          role="status"
        />
      </div>
    </div>
  );
};
