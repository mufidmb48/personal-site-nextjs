"use client";

import { Check, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { MouseEventHandler, ReactNode } from "react";
import { m3Springs } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

export type ChipVariant = "assist" | "filter" | "input" | "suggestion";
export type ChipSize = "sm" | "md";

const sizeStyles: Record<ChipSize, string> = {
  sm: "h-7 px-2.5 type-label-medium gap-1.5",
  md: "h-8 px-3 type-label-large gap-2",
};

export interface ChipProps {
  variant?: ChipVariant;
  size?: ChipSize;
  selected?: boolean;
  disabled?: boolean;
  leadingIcon?: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
  children: ReactNode;
}

export function Chip({
  variant = "assist",
  size = "md",
  selected = false,
  disabled = false,
  leadingIcon,
  onClick,
  onRemove,
  removeLabel,
  className,
  children,
}: ChipProps) {
  const isFilterSelected = variant === "filter" && selected;
  const isInputSelected = variant === "input" && selected;
  const isSelected = isFilterSelected || isInputSelected;
  const hasRemove = variant === "input" && typeof onRemove === "function";

  const sharedClasses = cn(
    "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden whitespace-nowrap rounded-sm border",
    "transition-[background-color,color,border-color,box-shadow] duration-150 ease-standard",
    isSelected
      ? "border-transparent bg-secondary-container text-on-secondary-container"
      : variant === "suggestion"
        ? "border-outline-variant bg-transparent text-on-surface-variant"
        : "border-outline-variant bg-transparent text-on-surface",
    disabled &&
      "pointer-events-none border-on-surface/[0.12] bg-transparent text-on-surface/[0.38]",
    disabled && isSelected && "border-transparent bg-on-surface/[0.12]",
    sizeStyles[size],
    className,
  );

  const labelText =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : undefined;

  // Avoid nesting <button> inside <button> when an input chip has a remove control.
  if (hasRemove) {
    return (
      <span
        className={cn(
          sharedClasses,
          "pr-1",
          onClick && !disabled && "hover:bg-on-surface/[0.04]",
        )}
      >
        {onClick ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            aria-pressed={isInputSelected || undefined}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs focus-visible:outline-offset-2 disabled:pointer-events-none"
          >
            {leadingIcon && (
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center text-on-surface-variant"
              >
                {leadingIcon}
              </span>
            )}
            <span>{children}</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            {leadingIcon && (
              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center text-on-surface-variant"
              >
                {leadingIcon}
              </span>
            )}
            <span>{children}</span>
          </span>
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={onRemove}
          aria-label={
            removeLabel ?? (labelText ? `Remove ${labelText}` : "Remove item")
          }
          className={cn(
            "ml-0.5 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-on-surface-variant",
            "transition-colors duration-150 hover:bg-on-surface/[0.08] hover:text-on-surface active:bg-on-surface/[0.12]",
            "disabled:pointer-events-none disabled:text-on-surface/[0.38]",
          )}
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      </span>
    );
  }

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={variant === "filter" ? selected : undefined}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={m3Springs.press}
      className={cn(
        sharedClasses,
        "cursor-pointer",
        "after:pointer-events-none after:absolute after:inset-0 after:bg-current after:opacity-0 after:transition-opacity after:duration-150",
        "hover:after:opacity-[0.08] focus-visible:after:opacity-[0.1] active:after:opacity-[0.12]",
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {isFilterSelected ? (
          <motion.span
            key="chip-check"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.5, width: 0 }}
            animate={{ opacity: 1, scale: 1, width: "auto" }}
            exit={{ opacity: 0, scale: 0.5, width: 0 }}
            transition={m3Springs.effects}
            className="inline-flex shrink-0 items-center overflow-hidden"
          >
            <Check size={size === "sm" ? 14 : 16} strokeWidth={2.2} />
          </motion.span>
        ) : leadingIcon ? (
          <motion.span
            key="chip-icon"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={m3Springs.effects}
            className={cn(
              "inline-flex shrink-0 items-center",
              !isSelected && "text-primary",
            )}
          >
            {leadingIcon}
          </motion.span>
        ) : null}
      </AnimatePresence>
      <span>{children}</span>
    </motion.button>
  );
}
