"use client";

import { motion } from "motion/react";

export function LinearProgress({
  progress,
  className = "",
}: {
  progress: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full h-1.5 rounded-full bg-[rgba(7,27,43,0.10)] overflow-hidden ${className}`}
    >
      <motion.div
        initial={false}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="h-full rounded-full bg-[#167D8D]"
      />
    </div>
  );
}
