"use client";

import { useEffect, useState } from "react";
import { useReducedMotion, useSpring } from "motion/react";

export function CountUp({
  value,
  prefix = "",
  suffix = "",
  padStart = 0,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  padStart?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const spring = useSpring(value, {
    stiffness: 120,
    damping: 22,
    mass: 0.6,
  });
  const [displayValue, setDisplayValue] = useState<number>(Math.round(value));

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(Math.round(value));
      return;
    }
    spring.set(value);
  }, [prefersReduced, spring, value]);

  useEffect(() => {
    if (prefersReduced) return;
    const unsubscribe = spring.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return () => unsubscribe();
  }, [prefersReduced, spring]);

  const formatted =
    padStart > 0
      ? String(displayValue).padStart(padStart, "0")
      : String(displayValue);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
