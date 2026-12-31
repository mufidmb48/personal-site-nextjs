"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import { m3Springs } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

export type CardVariant = "elevated" | "filled" | "outlined";
export type CardShape = "md" | "lg" | "xl";
export type CardPadding = "none" | "sm" | "md" | "lg";

const variantStyles: Record<CardVariant, string> = {
  elevated: "bg-surface-container-low shadow-elevation-1",
  filled: "bg-surface-container-highest shadow-elevation-0",
  outlined: "bg-surface border border-outline-variant shadow-elevation-0",
};

const interactiveVariantStyles: Record<CardVariant, string> = {
  elevated: "hover:shadow-elevation-2",
  filled: "hover:shadow-elevation-1",
  outlined: "hover:border-outline hover:shadow-elevation-1",
};

const shapeStyles: Record<CardShape, string> = {
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
};

const paddingStyles: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

export interface CardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  variant?: CardVariant;
  shape?: CardShape;
  padding?: CardPadding;
  interactive?: boolean;
  children?: ReactNode;
}

export function Card({
  variant = "elevated",
  shape = "lg",
  padding = "md",
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -2 } : undefined}
      whileTap={interactive ? { scale: 0.99 } : undefined}
      transition={m3Springs.effects}
      className={cn(
        "relative flex flex-col overflow-hidden text-on-surface",
        "transition-[box-shadow,border-color,background-color] duration-200 ease-standard",
        interactive &&
          "cursor-pointer after:pointer-events-none after:absolute after:inset-0 after:bg-on-surface after:opacity-0 after:transition-opacity after:duration-150 hover:after:opacity-[0.04] active:after:opacity-[0.08]",
        variantStyles[variant],
        interactive && interactiveVariantStyles[variant],
        shapeStyles[shape],
        paddingStyles[padding],
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)} {...props} />
  );
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("type-title-large text-on-surface", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("type-body-medium text-on-surface-variant", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("type-body-medium text-on-surface-variant", className)}
      {...props}
    />
  );
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mt-auto flex items-center gap-2 pt-4", className)}
      {...props}
    />
  );
}
