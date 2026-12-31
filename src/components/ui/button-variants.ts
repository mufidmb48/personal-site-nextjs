import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "filled" | "tonal" | "outlined" | "text";
export type ButtonSize = "sm" | "md" | "lg";

const variantStyles: Record<ButtonVariant, string> = {
  filled:
    "bg-primary text-on-primary shadow-elevation-0 hover:shadow-elevation-1",
  tonal:
    "bg-secondary-container text-on-secondary-container shadow-elevation-0 hover:shadow-elevation-1",
  outlined: "bg-transparent text-primary border border-outline",
  text: "bg-transparent text-primary",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-4 type-label-large gap-1.5",
  md: "h-10 px-6 type-label-large gap-2",
  lg: "h-12 px-7 type-title-small gap-2.5",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/**
 * Pure style helper usable in both Server Components and Client Components.
 */
export function buttonVariants({
  variant = "filled",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center overflow-hidden whitespace-nowrap rounded-full",
    "transition-[border-radius,box-shadow,background-color,color,border-color] duration-150 ease-emphasized",
    "active:rounded-lg",
    "after:pointer-events-none after:absolute after:inset-0 after:bg-current after:opacity-0 after:transition-opacity after:duration-150",
    "hover:after:opacity-[0.08] focus-visible:after:opacity-[0.1] active:after:opacity-[0.12]",
    "disabled:pointer-events-none disabled:border-on-surface/[0.12] disabled:bg-on-surface/[0.12] disabled:text-on-surface/[0.38] disabled:shadow-none disabled:after:opacity-0",
    variant === "text" && "disabled:bg-transparent disabled:border-transparent",
    variant === "outlined" && "disabled:bg-transparent",
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    className,
  );
}
