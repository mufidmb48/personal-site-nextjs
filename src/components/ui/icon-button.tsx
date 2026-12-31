"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";
import { m3Springs } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

export type IconButtonVariant = "standard" | "filled" | "tonal" | "outlined";
export type IconButtonSize = "sm" | "md" | "lg";

const sizeStyles: Record<IconButtonSize, string> = {
  sm: "size-9",
  md: "size-10",
  lg: "size-12",
};

function getVariantClasses(
  variant: IconButtonVariant,
  selected: boolean | undefined,
): string {
  const isToggle = selected !== undefined;

  switch (variant) {
    case "standard":
      return selected
        ? "bg-transparent text-primary"
        : "bg-transparent text-on-surface-variant";
    case "filled":
      if (isToggle && !selected) {
        return "bg-surface-container-highest text-primary";
      }
      return "bg-primary text-on-primary";
    case "tonal":
      if (isToggle && !selected) {
        return "bg-surface-container-highest text-on-surface-variant";
      }
      return "bg-secondary-container text-on-secondary-container";
    case "outlined":
      return selected
        ? "bg-inverse-surface text-inverse-on-surface border border-transparent"
        : "bg-transparent text-on-surface-variant border border-outline";
  }
}

export interface IconButtonProps
  extends Omit<HTMLMotionProps<"button">, "children" | "aria-label"> {
  "aria-label": string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  selected?: boolean;
  children: ReactNode;
}

export function IconButton({
  "aria-label": ariaLabel,
  variant = "standard",
  size = "md",
  selected,
  disabled = false,
  type = "button",
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <motion.button
      type={type}
      aria-label={ariaLabel}
      aria-pressed={selected}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.92 }}
      transition={m3Springs.press}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center overflow-hidden rounded-full",
        "transition-[border-radius,background-color,color,border-color,box-shadow] duration-150 ease-emphasized",
        "active:rounded-lg",
        "after:pointer-events-none after:absolute after:inset-0 after:bg-current after:opacity-0 after:transition-opacity after:duration-150",
        "hover:after:opacity-[0.08] focus-visible:after:opacity-[0.1] active:after:opacity-[0.12]",
        "disabled:pointer-events-none disabled:text-on-surface/[0.38] disabled:after:opacity-0",
        variant !== "standard" &&
          variant !== "outlined" &&
          "disabled:bg-on-surface/[0.12]",
        variant === "outlined" &&
          "disabled:bg-transparent disabled:border-on-surface/[0.12]",
        variant === "standard" && "disabled:bg-transparent",
        sizeStyles[size],
        getVariantClasses(variant, selected),
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="inline-flex items-center justify-center">
        {children}
      </span>
    </motion.button>
  );
}
