"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function AnimatedList({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <AnimatePresence mode="popLayout">{children}</AnimatePresence>
    </div>
  );
}

export function AnimatedListItem({
  children,
  itemKey,
  index = 0,
  className = "",
}: {
  children: React.ReactNode;
  itemKey: string | number;
  index?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      key={itemKey}
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        prefersReduced
          ? undefined
          : { opacity: 0, scale: 0.96, transition: { duration: 0.16 } }
      }
      transition={{
        duration: prefersReduced ? 0 : 0.28,
        delay: prefersReduced ? 0 : Math.min(index * 0.04, 0.2),
        ease: EASE_OUT,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
