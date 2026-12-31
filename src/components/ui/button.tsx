"use client";

import { Loader2 } from "lucide-react";
import { motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";
import {
  buttonVariants,
  type ButtonSize,
  type ButtonStyleOptions,
  type ButtonVariant,
} from "@/components/ui/button-variants";
import { m3Springs } from "@/lib/motion";

export {
  buttonVariants,
  type ButtonSize,
  type ButtonStyleOptions,
  type ButtonVariant,
};

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = "filled",
  size = "md",
  leadingIcon,
  trailingIcon,
  loading = false,
  fullWidth = false,
  disabled = false,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={m3Springs.press}
      className={buttonVariants({ variant, size, fullWidth, className })}
      {...props}
    >
      {loading ? (
        <Loader2
          size={size === "sm" ? 16 : 18}
          strokeWidth={2}
          aria-hidden="true"
          className="animate-spin motion-reduce:animate-none"
        />
      ) : leadingIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {leadingIcon}
        </span>
      ) : null}
      {children != null && <span>{children}</span>}
      {!loading && trailingIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {trailingIcon}
        </span>
      ) : null}
    </motion.button>
  );
}
