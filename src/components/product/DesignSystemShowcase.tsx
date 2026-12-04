"use client";

import { useState } from "react";
import { Badge, LiveDot } from "@/components/ui/Primitives";
import { BlurText } from "@/components/motion/BlurText";
import { CountUp } from "@/components/motion/CountUp";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { InteractiveStepper } from "@/components/motion/InteractiveStepper";
import { Dialog } from "@/components/material/Dialog";
import { Drawer } from "@/components/material/Drawer";
import { Accordion } from "@/components/material/Accordion";
import { StarRating } from "@/components/material/StarRating";
import { Switch } from "@/components/material/Switch";
import { LinearProgress } from "@/components/material/LinearProgress";
import { Tooltip } from "@/components/material/Tooltip";
import { useToast } from "@/components/material/ToastProvider";
import { useCommandSearch } from "@/components/product/AppProviders";

export function DesignSystemShowcase() {
  const { toast } = useToast();
  const { openSearch } = useCommandSearch();
  const [count, setCount] = useState(4);
  const [stars, setStars] = useState(5);
  const [switchOn, setSwitchOn] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex flex-col gap-10">
      <div>
        <Badge>DESIGN SYSTEM · REACT BITS + MATERIAL + 21ST.DEV</Badge>
        <BlurText
          text="Tokens e Componentes do Fila Zero"
          as="h1"
          className="text-[36px] md:text-[42px] font-bold text-[#071B2B] mt-3"
        />
        <p className="text-[16px] text-[rgba(7,27,43,0.68)] mt-1">
          Showcase interativo das animações, microinterações e componentes de interface usados em todo o projeto.
        </p>
      </div>

      {/* Paleta */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { name: "Canvas", hex: "#F2F4F5", bg: "bg-[#F2F4F5]" },
          { name: "Surface", hex: "#FFFFFF", bg: "bg-[#FFFFFF]" },
          { name: "Ink", hex: "#071B2B", bg: "bg-[#071B2B]" },
          { name: "Teal Brand", hex: "#167D8D", bg: "bg-[#167D8D]" },
        ].map((c) => (
          <SpotlightCard key={c.name} tone="white" className="p-5">
            <div
              className={`h-12 rounded-[12px] ${c.bg} border border-[rgba(7,27,43,0.12)]`}
            />
            <p className="font-bold text-[14px] mt-3">{c.name}</p>
            <p className="text-[13px] text-[rgba(7,27,43,0.68)]">{c.hex}</p>
          </SpotlightCard>
        ))}
      </section>

      {/* React Bits + Material Controls */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SpotlightCard tone="soft" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Badge>REACT BITS · COUNTUP + SPOTLIGHT</Badge>
            <LiveDot />
          </div>
          <div className="flex items-baseline gap-4">
            <CountUp
              value={count}
              className="text-[48px] font-bold text-[#167D8D] leading-none"
            />
            <span className="text-[15px] text-[rgba(7,27,43,0.68)]">
              pessoas na fila
            </span>
          </div>
          <LinearProgress progress={(count / 10) * 100} />
          <div className="flex flex-wrap gap-3 pt-1">
            <MagneticButton
              onClick={() => setCount((c) => Math.min(10, c + 1))}
              className="h-[44px] px-4 text-[14px]"
            >
              + Pessoa
            </MagneticButton>
            <MagneticButton
              variant="secondary"
              onClick={() => setCount((c) => Math.max(0, c - 1))}
              className="h-[44px] px-4 text-[14px]"
            >
              - Pessoa
            </MagneticButton>
          </div>
        </SpotlightCard>

        <SpotlightCard tone="white" className="flex flex-col gap-4">
          <Badge className="w-fit">MATERIAL + 21ST.DEV INTERAÇÕES</Badge>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={switchOn}
                onChange={(next) => {
                  setSwitchOn(next);
                  toast({
                    title: next ? "Switch ativado" : "Switch desativado",
                    variant: "info",
                  });
                }}
                label="Toggle exemplo"
              />
              <span className="text-[14px] font-semibold">
                {switchOn ? "Ativo" : "Pausado"}
              </span>
            </div>
            <StarRating value={stars} onChange={setStars} />
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <MagneticButton
              variant="primary"
              onClick={() =>
                toast({
                  title: "Snackbar Material",
                  description: "Notificação em tempo real do Fila Zero.",
                  variant: "success",
                })
              }
              className="h-[42px] px-4 text-[13px]"
            >
              Testar Toast
            </MagneticButton>
            <MagneticButton
              variant="secondary"
              onClick={() => setDrawerOpen(true)}
              className="h-[42px] px-4 text-[13px]"
            >
              Abrir Drawer
            </MagneticButton>
            <MagneticButton
              variant="ice"
              onClick={() => setDialogOpen(true)}
              className="h-[42px] px-4 text-[13px]"
            >
              Abrir Dialog
            </MagneticButton>
            <Tooltip content="Atalho global Ctrl+K / ⌘K">
              <MagneticButton
                variant="secondary"
                onClick={openSearch}
                className="h-[42px] px-4 text-[13px]"
              >
                Busca ⌘K
              </MagneticButton>
            </Tooltip>
          </div>
        </SpotlightCard>
      </section>

      <InteractiveStepper />

      <Accordion
        items={[
          {
            id: "a1",
            question: "Material Accordion integrado ao Design System",
            answer:
              "Construído com Tailwind e Motion para animar altura e rotação do ícone com zero CSS-in-JS.",
          },
          {
            id: "a2",
            question: "Acessibilidade e movimento reduzido",
            answer:
              "Todo o sistema respeita prefers-reduced-motion via MotionConfig e suporta navegação por teclado (Escape, setas e Enter).",
          },
        ]}
      />

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        badge="MATERIAL DIALOG"
        title="Confirmação modal acessível"
        description="Fecha com Escape, clique fora ou pelo botão abaixo."
        footer={
          <MagneticButton
            onClick={() => setDialogOpen(false)}
            className="h-[42px] px-5 text-[14px]"
          >
            Entendi
          </MagneticButton>
        }
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Material Drawer"
        subtitle="Painel lateral usado para menus, detalhes rápidos e formulários."
      >
        <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
          Este painel desliza da direita com spring suave e bloqueia a rolagem da página enquanto está aberto.
        </p>
      </Drawer>
    </div>
  );
}
