"use client";

import { motion } from "motion/react";

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[28px] w-[50px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#167D8D] focus:ring-offset-2 disabled:opacity-50 ${
        checked ? "bg-[#167D8D]" : "bg-[rgba(7,27,43,0.22)]"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 450, damping: 32 }}
        className={`block size-[22px] rounded-full bg-[#FFFFFF] shadow-sm ${
          checked ? "ml-auto" : "mr-auto"
        }`}
      />
    </button>
  );
}
