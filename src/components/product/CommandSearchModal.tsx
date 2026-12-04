"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Clock3,
  Compass,
  HelpCircle,
  LayoutDashboard,
  Palette,
  Search,
  Sparkles,
  X,
} from "lucide-react";

interface EstablishmentOption {
  id: number;
  name: string;
  slug: string;
  specialty: string;
  neighborhood: string;
  city: string;
  queueStatus: "OPEN" | "PAUSED";
  waitingCount: number;
  estimatedWait: number;
}

interface QuickAction {
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "minha-fila",
    label: "Minha fila ativa",
    hint: "Acompanhar posição em tempo real",
    href: "/minha-fila",
    icon: Clock3,
  },
  {
    id: "painel",
    label: "Painel da equipe",
    hint: "Chamar clientes e gerenciar fila",
    href: "/painel",
    icon: LayoutDashboard,
  },
  {
    id: "como-funciona",
    label: "Como funciona",
    hint: "Passo a passo do Fila Zero",
    href: "/como-funciona",
    icon: Compass,
  },
  {
    id: "demo",
    label: "Modo demonstração",
    hint: "Avançar fila e testar cenários",
    href: "/demo",
    icon: Sparkles,
  },
  {
    id: "ajuda",
    label: "Central de ajuda",
    hint: "Perguntas frequentes",
    href: "/ajuda",
    icon: HelpCircle,
  },
  {
    id: "ui",
    label: "Design System (/ui)",
    hint: "Componentes e animações",
    href: "/ui",
    icon: Palette,
  },
];

export function CommandSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<EstablishmentOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
      return;
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/establishments?q=${encodeURIComponent(query)}&city=Todas`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) {
          setPlaces(data.establishments ?? []);
          setActiveIndex(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 140);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_ACTIONS;
    return QUICK_ACTIONS.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
  }, [query]);

  const combinedItems = useMemo(() => {
    const placeItems = places.map((p) => ({
      key: `place-${p.id}`,
      href: `/lugar/${p.slug}`,
    }));
    const actionItems = filteredActions.map((a) => ({
      key: `action-${a.id}`,
      href: a.href,
    }));
    return [...placeItems, ...actionItems];
  }, [places, filteredActions]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          combinedItems.length ? (prev + 1) % combinedItems.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          combinedItems.length
            ? (prev - 1 + combinedItems.length) % combinedItems.length
            : 0
        );
      } else if (e.key === "Enter" && combinedItems[activeIndex]) {
        e.preventDefault();
        const target = combinedItems[activeIndex];
        onClose();
        router.push(target.href);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, combinedItems, activeIndex, onClose, router]);

  function navigateTo(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Busca rápida"
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#071B2B]/40 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-[620px] rounded-[24px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.14)] shadow-dialog overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[rgba(7,27,43,0.10)]">
              <Search className="size-5 text-[#167D8D] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar lugar, atendimento ou atalho..."
                className="w-full bg-transparent text-[16px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.5)] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Fechar busca"
                onClick={onClose}
                className="size-8 rounded-[10px] bg-[#F2F4F5] hover:bg-[#B9E4E8] text-[#071B2B] inline-flex items-center justify-center shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 flex flex-col gap-4">
              <div>
                <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[rgba(7,27,43,0.55)]">
                  Estabelecimentos {loading ? "· atualizando..." : ""}
                </p>
                {places.length === 0 && !loading ? (
                  <p className="px-3 py-2 text-[14px] text-[rgba(7,27,43,0.68)]">
                    Nenhum estabelecimento encontrado para &quot;{query}&quot;.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {places.map((p, idx) => {
                      const isSelected = activeIndex === idx;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigateTo(`/lugar/${p.slug}`)}
                          className={`w-full px-3 py-2.5 rounded-[14px] flex items-center justify-between gap-3 text-left transition-colors ${
                            isSelected
                              ? "bg-[#E5F4F6]"
                              : "hover:bg-[#F2F4F5]"
                          }`}
                        >
                          <div>
                            <p className="text-[14px] font-bold text-[#071B2B]">
                              {p.name}
                            </p>
                            <p className="text-[12px] text-[rgba(7,27,43,0.68)]">
                              {p.specialty} · {p.neighborhood} · {p.city}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[12px] font-semibold tabular-nums ${
                                p.queueStatus === "OPEN"
                                  ? "bg-[#B9E4E8] text-[#071B2B]"
                                  : "bg-[#F2F4F5] text-[rgba(7,27,43,0.65)]"
                              }`}
                            >
                              {p.queueStatus === "OPEN"
                                ? `${p.waitingCount} · ~${p.estimatedWait} min`
                                : "Pausada"}
                            </span>
                            <ArrowRight className="size-4 text-[#167D8D]" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {filteredActions.length > 0 && (
                <div>
                  <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[rgba(7,27,43,0.55)]">
                    Navegação rápida
                  </p>
                  <div className="flex flex-col gap-1">
                    {filteredActions.map((act, idx) => {
                      const globalIdx = places.length + idx;
                      const isSelected = activeIndex === globalIdx;
                      const Icon = act.icon;
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          onClick={() => navigateTo(act.href)}
                          className={`w-full px-3 py-2.5 rounded-[14px] flex items-center justify-between gap-3 text-left transition-colors ${
                            isSelected
                              ? "bg-[#E5F4F6]"
                              : "hover:bg-[#F2F4F5]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="size-8 rounded-[10px] bg-[#F2F4F5] text-[#167D8D] inline-flex items-center justify-center shrink-0">
                              <Icon className="size-4" />
                            </span>
                            <div>
                              <p className="text-[14px] font-semibold text-[#071B2B]">
                                {act.label}
                              </p>
                              <p className="text-[12px] text-[rgba(7,27,43,0.68)]">
                                {act.hint}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="size-4 text-[rgba(7,27,43,0.45)]" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-2.5 bg-[#F2F4F5] border-t border-[rgba(7,27,43,0.08)] flex items-center justify-between text-[12px] text-[rgba(7,27,43,0.65)]">
              <span>Use ↑ ↓ para navegar e Enter para abrir</span>
              <span className="font-semibold">ESC para fechar</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
