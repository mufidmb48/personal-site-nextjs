"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { m3Springs } from "@/lib/motion";

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={m3Springs.spatial}>
      {children}
    </MotionConfig>
  );
}
