"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function Dialog({
  open,
  onClose,
  title,
  description,
  badge,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  badge?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#071B2B]/40 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="relative z-10 w-full max-w-[480px] rounded-[24px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.12)] p-6 shadow-dialog"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                {badge && (
                  <span className="inline-flex items-center h-[28px] px-3 rounded-[14px] bg-[#B9E4E8] text-[#071B2B] text-[12px] font-bold mb-2">
                    {badge}
                  </span>
                )}
                <h2 className="text-[22px] font-bold text-[#071B2B] leading-tight">
                  {title}
                </h2>
                {description && (
                  <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1.5">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Fechar janela"
                onClick={onClose}
                className="size-9 rounded-[12px] bg-[#F2F4F5] hover:bg-[#B9E4E8] text-[#071B2B] inline-flex items-center justify-center shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>

            {children && <div className="mt-4">{children}</div>}

            {footer && (
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
