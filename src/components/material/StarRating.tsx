"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Star } from "lucide-react";

export function StarRating({
  value,
  onChange,
  readOnly = false,
  size = "md",
}: {
  value: number;
  onChange?: (next: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md";
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const display = hovered ?? value;
  const iconClass = size === "sm" ? "size-4" : "size-5";

  return (
    <div
      className="inline-flex items-center gap-1"
      onMouseLeave={() => setHovered(null)}
      role={readOnly ? undefined : "radiogroup"}
      aria-label="Avaliação em estrelas"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(display);
        if (readOnly) {
          return (
            <Star
              key={star}
              className={`${iconClass} ${
                filled
                  ? "fill-[#167D8D] text-[#167D8D]"
                  : "text-[rgba(7,27,43,0.22)]"
              }`}
            />
          );
        }

        return (
          <motion.button
            key={star}
            type="button"
            whileTap={{ scale: 1.25 }}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange?.(star)}
            aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`}
            className="p-0.5 rounded focus:outline-none focus:ring-2 focus:ring-[#167D8D]"
          >
            <Star
              className={`${iconClass} transition-colors ${
                filled
                  ? "fill-[#167D8D] text-[#167D8D]"
                  : "text-[rgba(7,27,43,0.25)] hover:text-[#167D8D]"
              }`}
            />
          </motion.button>
        );
      })}
    </div>
  );
}
