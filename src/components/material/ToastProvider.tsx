"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastVariant = "default" | "success" | "info" | "warning";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

interface ToastItem extends ToastInput {
  id: number;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toast: () => {},
    };
  }
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = ++nextId.current;
      setItems((prev) => [...prev.slice(-3), { ...input, id }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-[380px] pointer-events-none"
      >
        <AnimatePresence mode="popLayout">
          {items.map((item) => {
            const Icon =
              item.variant === "success"
                ? CheckCircle2
                : item.variant === "warning"
                ? AlertCircle
                : Info;

            const accentClass =
              item.variant === "success"
                ? "text-[#167D8D]"
                : item.variant === "warning"
                ? "text-amber-400"
                : "text-[#B9E4E8]";

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.95 }}
                transition={{ duration: 0.22 }}
                className="pointer-events-auto relative overflow-hidden rounded-[18px] bg-[#071B2B] text-[#EEEEEE] p-4 shadow-dialog border border-[rgba(185,228,232,0.22)]"
              >
                <div className="flex items-start gap-3">
                  <Icon className={`size-5 shrink-0 mt-0.5 ${accentClass}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold leading-snug">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="text-[13px] text-[rgba(238,238,238,0.75)] mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    )}
                    {item.action && (
                      <div className="mt-2">
                        {item.action.href ? (
                          <Link
                            href={item.action.href}
                            onClick={() => dismiss(item.id)}
                            className="text-[13px] font-semibold text-[#B9E4E8] underline underline-offset-4"
                          >
                            {item.action.label}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              item.action?.onClick?.();
                              dismiss(item.id);
                            }}
                            className="text-[13px] font-semibold text-[#B9E4E8] underline underline-offset-4"
                          >
                            {item.action.label}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Fechar aviso"
                    onClick={() => dismiss(item.id)}
                    className="p-1 rounded-lg text-[rgba(238,238,238,0.65)] hover:text-[#EEEEEE] hover:bg-white/10"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: 4.2, ease: "linear" }}
                  style={{ transformOrigin: "left" }}
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#167D8D]"
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
