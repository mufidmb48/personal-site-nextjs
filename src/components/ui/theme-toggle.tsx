"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useId, useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { useTheme } from "@/hooks/use-theme";
import { m3Springs } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";
import type { ThemePreference } from "@/types/theme";

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}> = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

const NEXT_THEME: Record<ThemePreference, ThemePreference> = {
  light: "dark",
  dark: "system",
  system: "light",
};

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export interface ThemeToggleProps {
  variant?: "segmented" | "compact";
  showLabels?: boolean;
  className?: string;
}

export function ThemeToggle({
  variant = "segmented",
  showLabels = true,
  className,
}: ThemeToggleProps) {
  const { preference, setPreference } = useTheme();
  const isClient = useIsClient();
  const indicatorId = useId();
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleRadioKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = THEME_OPTIONS.length;
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % count;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setPreference(THEME_OPTIONS[nextIndex].value);
      optionRefs.current[nextIndex]?.focus();
    }
  };

  if (variant === "compact") {
    const active = isClient ? preference : "system";
    const next = NEXT_THEME[active];
    const currentOption =
      THEME_OPTIONS.find((opt) => opt.value === active) ?? THEME_OPTIONS[2];
    const ActiveIcon = currentOption.Icon;

    return (
      <IconButton
        variant="tonal"
        size="md"
        aria-label={`Color theme: ${currentOption.label}. Switch to ${next}`}
        onClick={() => setPreference(next)}
        className={className}
      >
        <ActiveIcon size={20} strokeWidth={1.8} />
      </IconButton>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={cn(
        "inline-flex items-center rounded-full border border-outline-variant bg-surface-container-low p-1",
        className,
      )}
    >
      {THEME_OPTIONS.map(({ value, label, Icon }, index) => {
        const isActive = isClient && preference === value;
        const isTabbable = isClient ? isActive : value === "system";

        return (
          <button
            key={value}
            ref={(el) => {
              optionRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            tabIndex={isTabbable ? 0 : -1}
            onClick={() => setPreference(value)}
            onKeyDown={(event) => handleRadioKeyDown(event, index)}
            className={cn(
              "relative inline-flex h-8 cursor-pointer select-none items-center justify-center gap-1.5 rounded-full px-3 type-label-medium",
              "transition-colors duration-150 ease-standard",
              !showLabels && "size-8 px-0",
              isActive
                ? "text-on-secondary-container"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {isActive && (
              <motion.span
                layoutId={`theme-pill-${indicatorId}`}
                transition={m3Springs.spatial}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-secondary-container"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
              {showLabels && <span>{label}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
