"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Clock3, MapPin } from "lucide-react";
import { QueueAvatarRow } from "@/components/ui/Primitives";

const STEPS = [
  {
    number: "01",
    title: "Escolha um lugar",
    headline: "Compare a espera antes de sair.",
    detail:
      "Veja quantas pessoas estão na frente e o ritmo real dos últimos atendimentos em clínicas, barbearias, restaurantes e serviços.",
    icon: MapPin,
    previewBadge: "Clínica Horizonte · Aberto agora",
    previewStat: "4 pessoas · ~18 min",
  },
  {
    number: "02",
    title: "Entre na fila",
    headline: "Confirme pelo celular em segundos.",
    detail:
      "Sem app para baixar. Escolha o tipo de atendimento, informe seu nome e receba sua senha única na mesma hora.",
    icon: CheckCircle2,
    previewBadge: "Senha gerada na hora",
    previewStat: "Código HZ-024 · Vaga garantida",
  },
  {
    number: "03",
    title: "Acompanhe ao vivo",
    headline: "Chegue só quando estiver perto.",
    detail:
      "A tela atualiza automaticamente em tempo real. Ative os avisos do navegador e compartilhe sua posição com quem quiser.",
    icon: Clock3,
    previewBadge: "Atualização ao vivo",
    previewStat: "Falta 1 pessoa · Hora de ir",
  },
] as const;

export function InteractiveStepper({
  className = "",
}: {
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];
  const Icon = current.icon;

  return (
    <div
      className={`rounded-[24px] bg-[#E5F4F6] border border-[rgba(22,125,141,0.35)] p-[26px] md:p-[28px] shadow-card flex flex-col justify-between gap-5 ${className}`}
    >
      <div className="flex flex-col gap-3">
        <span className="inline-flex items-center justify-center h-[32px] px-[12px] rounded-[16px] bg-[#B9E4E8] text-[#071B2B] text-[13px] font-semibold w-fit">
          SEM COMPLICAÇÃO
        </span>
        <h3 className="text-[26px] md:text-[28px] font-bold text-[#071B2B]">
          Entre na fila pelo celular.
        </h3>
        <p className="text-[16px] text-[rgba(7,27,43,0.68)] max-w-[460px]">
          Acompanhe a fila em tempo real e saiba quando sua vez estiver chegando.
        </p>
      </div>

      {/* Barra de progresso conectora animada + Etapas interativas */}
      <div className="flex flex-col gap-2.5">
        <div className="h-[3px] w-full rounded-full bg-[rgba(7,27,43,0.10)] overflow-hidden">
          <motion.div
            initial={false}
            animate={{ scaleX: (activeIndex + 1) / STEPS.length }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            style={{ transformOrigin: "left" }}
            className="h-full w-full bg-[#167D8D]"
          />
        </div>

        <div className="grid grid-cols-3 gap-3 relative">
          {STEPS.map((step, index) => {
            const isActive = index === activeIndex;
            const isCompleted = index < activeIndex;
            return (
              <motion.button
                key={step.number}
                type="button"
                whileHover={prefersReduced ? undefined : { y: -3 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                className={`group text-left sm:text-center flex flex-col items-start sm:items-center gap-2 p-2.5 rounded-[16px] transition-colors ${
                  isActive
                    ? "bg-[#FFFFFF] border border-[#167D8D] shadow-sm"
                    : "hover:bg-[rgba(255,255,255,0.65)] border border-transparent"
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center h-[30px] px-[12px] rounded-[15px] text-[13px] font-bold transition-colors ${
                    isActive
                      ? "bg-[#071B2B] text-[#EEEEEE]"
                      : isCompleted
                      ? "bg-[#167D8D] text-[#EEEEEE]"
                      : "bg-[#B9E4E8] text-[#071B2B]"
                  }`}
                >
                  {step.number}
                </span>
                <span className="text-[13px] md:text-[14px] font-semibold text-[#071B2B] leading-snug">
                  {step.title}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Prévia animada da etapa selecionada */}
      <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] p-4 min-h-[112px] flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.number}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-[12px] bg-[#E5F4F6] text-[#167D8D] flex items-center justify-center shrink-0">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="text-[15px] font-bold text-[#071B2B]">
                  {current.headline}
                </p>
                <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-0.5 leading-relaxed">
                  {current.detail}
                </p>
              </div>
            </div>
            <div className="shrink-0 sm:text-right bg-[#F5F7F8] border border-[rgba(7,27,43,0.06)] rounded-[14px] px-3.5 py-2.5 flex flex-col sm:items-end gap-1.5">
              <p className="text-[11px] font-bold text-[#167D8D] uppercase tracking-wide">
                {current.previewBadge}
              </p>
              {activeIndex === 0 && (
                <QueueAvatarRow count={3} maxShow={3} numbered={false} size="sm" />
              )}
              <p className="text-[13px] font-semibold text-[#071B2B] tabular-nums">
                {current.previewStat}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-[10px]">
        <span className="text-[18px] font-bold text-[#071B2B]">✦</span>
        <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
          Sem app para baixar. É só abrir e acompanhar.
        </p>
      </div>
    </div>
  );
}
