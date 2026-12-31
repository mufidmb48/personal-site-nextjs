"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { m3Springs } from "@/lib/motion";

export interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Restrained entrance reveal that respects MotionConfig reducedMotion="user".
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ ...m3Springs.effects, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
