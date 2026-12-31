import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "default" | "narrow" | "wide";
}

const sizeClasses = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
};

export function Container({ size = "default", className, ...props}: ContainerProps) {
  return (
    <div className={cn("mx-auto w-full px-5 sm:px-8", sizeClasses[size], className, )} {...props} />
  );
}
