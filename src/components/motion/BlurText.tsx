"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function BlurText({
  text,
  className = "",
  as = "h1",
  delayStep = 0.045,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "p" | "span";
  delayStep?: number;
}) {
  const prefersReduced = useReducedMotion();
  const words = text.split(" ");
  const Tag = as;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{
            duration: 0.45,
            delay: index * delayStep,
            ease: EASE_OUT_EXPO,
          }}
          className="inline-block mr-[0.26em] last:mr-0 will-change-transform"
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}
