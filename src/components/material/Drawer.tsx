"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = "right",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: "right" | "left";
  children: React.ReactNode;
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

  const initialX = side === "right" ? "100%" : "-100%";

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 flex"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#071B2B]/35 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: initialX }}
            animate={{ x: 0 }}
            exit={{ x: initialX }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
            className={`relative z-10 h-full w-full max-w-[440px] bg-[#FFFFFF] shadow-dialog flex flex-col ${
              side === "right" ? "ml-auto border-l" : "mr-auto border-r"
            } border-[rgba(7,27,43,0.12)]`}
          >
            <div className="px-6 py-5 border-b border-[rgba(7,27,43,0.10)] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[20px] font-bold text-[#071B2B] leading-tight">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Fechar painel lateral"
                onClick={onClose}
                className="size-9 rounded-[12px] bg-[#F2F4F5] hover:bg-[#B9E4E8] text-[#071B2B] inline-flex items-center justify-center transition-colors shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
