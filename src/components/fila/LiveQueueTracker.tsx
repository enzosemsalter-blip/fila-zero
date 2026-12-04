"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Bell,
  Check,
  Copy,
  MapPin,
  RefreshCw,
  Share2,
  Volume2,
} from "lucide-react";
import { Badge, LiveDot } from "@/components/ui/Primitives";
import { QueueAvatar } from "@/components/ui/QueueAvatar";
import { ConnectionBanner } from "@/components/ui/ConnectionBanner";
import { CountUp } from "@/components/motion/CountUp";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { AnimatedList, AnimatedListItem } from "@/components/motion/AnimatedList";
import { LinearProgress } from "@/components/material/LinearProgress";
import { Switch } from "@/components/material/Switch";
import { Dialog } from "@/components/material/Dialog";
import { Drawer } from "@/components/material/Drawer";
import { useToast } from "@/components/material/ToastProvider";
import type { TicketStatus } from "@/lib/validators";

export interface TicketLiveDTO {
  id: number;
  code: string;
  guestName: string;
  status: TicketStatus;
  onTheWay: boolean;
  notifyEnabled: boolean;
  joinedAt: string;
  calledAt: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  peopleAhead: number;
  estimatedWait: number;
  isReturn: boolean;
  service: {
    id: number;
    name: string;
    description: string;
  };
  establishment: {
    id: number;
    name: string;
    slug: string;
    address: string;
    neighborhood: string;
    city: string;
  };
  shareToken: string | null;
  updatedAt: string;
}

function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5 suave
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.38);
    });
  } catch {
    // áudio bloqueado pelo navegador
  }
}

export function LiveQueueTracker({
  initialTicket,
}: {
  initialTicket: TicketLiveDTO | null;
}) {
  const { toast } = useToast();
  const [ticket, setTicket] = useState<TicketLiveDTO | null>(initialTicket);
  const [fetchError, setFetchError] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [cycleProgress, setCycleProgress] = useState(15);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [shareDrawerOpen, setShareDrawerOpen] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(
    initialTicket?.shareToken ?? null
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const notifiedKeyRef = useRef<string | null>(null);
  const mutationVersionRef = useRef(0);

  const poll = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    const startVersion = mutationVersionRef.current;
    try {
      const res = await fetch("/api/tickets/active", { cache: "no-store" });
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      if (mutationVersionRef.current !== startVersion) return;
      setTicket(data.ticket ?? null);
      if (data.ticket?.shareToken) setShareToken(data.ticket.shareToken);
      setFetchError(false);
      setCycleProgress(0);
    } catch {
      if (mutationVersionRef.current === startVersion) {
        setFetchError(true);
      }
    } finally {
      if (manual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const pollId = window.setInterval(() => poll(false), 4000);
    const barId = window.setInterval(() => {
      setCycleProgress((p) => (p >= 100 ? 0 : Math.min(100, p + 12.5)));
    }, 500);
    return () => {
      window.clearInterval(pollId);
      window.clearInterval(barId);
    };
  }, [poll]);

  useEffect(() => {
    if (!ticket) return;
    const triggerKey =
      ticket.status === "CALLED"
        ? `called-${ticket.id}`
        : ticket.status === "WAITING" && ticket.peopleAhead <= 1
        ? `near-${ticket.id}-${ticket.peopleAhead}`
        : null;

    if (!triggerKey || notifiedKeyRef.current === triggerKey) return;
    notifiedKeyRef.current = triggerKey;

    if (soundEnabled) {
      playSoftChime();
    }

    if (
      ticket.notifyEnabled &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      new Notification(
        ticket.status === "CALLED"
          ? `É sua vez na ${ticket.establishment.name}!`
          : `Sua vez está chegando na ${ticket.establishment.name}`,
        {
          body:
            ticket.status === "CALLED"
              ? `Código ${ticket.code} · Dirija-se à recepção.`
              : `Falta só ${ticket.peopleAhead} pessoa na sua frente.`,
        }
      );
    }
  }, [ticket, soundEnabled]);

  async function handleOnTheWay() {
    if (!ticket) return;
    mutationVersionRef.current += 1;
    setBusy("way");
    try {
      await fetch(`/api/tickets/${ticket.id}/on-the-way`, { method: "POST" });
      toast({
        title: "Estabelecimento avisado!",
        description: "A equipe já sabe que você está a caminho.",
        variant: "success",
      });
      await poll(false);
    } finally {
      setBusy(null);
    }
  }

  async function handleToggleNotify() {
    if (!ticket) return;
    mutationVersionRef.current += 1;
    setBusy("notify");
    try {
      const nextEnabled = !ticket.notifyEnabled;
      if (
        nextEnabled &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "default"
      ) {
        await Notification.requestPermission().catch(() => "default");
      }

      const res = await fetch(`/api/tickets/${ticket.id}/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: nextEnabled }),
      });

      if (res.ok) {
        toast({
          title: nextEnabled ? "Avisos ativados!" : "Avisos pausados",
          description: nextEnabled
            ? "Você será avisado quando sua vez estiver perto."
            : "Alertas visuais do navegador desativados.",
          variant: nextEnabled ? "success" : "info",
        });
        await poll(false);
      }
    } finally {
      setBusy(null);
    }
  }

  async function handleConfirmLeave() {
    if (!ticket) return;
    mutationVersionRef.current += 1;
    setBusy("leave");
    try {
      const res = await fetch(`/api/tickets/${ticket.id}/leave`, {
        method: "POST",
      });
      if (res.ok) {
        setLeaveDialogOpen(false);
        toast({
          title: "Você saiu da fila",
          description: "Sua vaga foi liberada.",
          variant: "default",
        });
        await poll(false);
      }
    } finally {
      setBusy(null);
    }
  }

  async function handleCopyCode() {
    if (!ticket) return;
    await navigator.clipboard.writeText(ticket.code);
    setCopiedCode(true);
    toast({
      title: `Código ${ticket.code} copiado!`,
      description: "Apresente este código na recepção ao chegar.",
      variant: "success",
    });
    window.setTimeout(() => setCopiedCode(false), 2000);
  }

  async function handleOpenShare() {
    if (!ticket) return;
    setShareDrawerOpen(true);
    if (!shareToken) {
      const res = await fetch(`/api/tickets/${ticket.id}/share`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.token) setShareToken(data.token);
    }
  }

  async function handleCopyShareUrl() {
    if (!shareToken) return;
    const url = `${window.location.origin}/f/${shareToken}`;
    await navigator.clipboard.writeText(url);
    setCopiedShare(true);
    toast({
      title: "Link copiado!",
      description: "Cole em uma conversa para acompanhar ao vivo.",
      variant: "success",
    });
    window.setTimeout(() => setCopiedShare(false), 2000);
  }

  async function handleRevokeShare() {
    if (!ticket) return;
    await fetch(`/api/tickets/${ticket.id}/share`, { method: "DELETE" });
    setShareToken(null);
    setShareDrawerOpen(false);
    toast({
      title: "Compartilhamento encerrado",
      description: "O link público anterior foi desativado.",
      variant: "info",
    });
  }

  if (!ticket) {
    return (
      <div className="flex flex-col gap-5">
        <ConnectionBanner hasError={fetchError} />
        <SpotlightCard
          tone="white"
          interactive={false}
          className="max-w-[660px] flex flex-col gap-4"
        >
          <Badge className="w-fit">SUA FILA</Badge>
          <h1 className="text-[32px] font-bold text-[#071B2B]">
            Nenhuma fila ativa
          </h1>
          <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
            Você ainda não entrou em nenhuma fila neste navegador. Escolha um estabelecimento para acompanhar a espera ao vivo.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <MagneticButton href="/" className="h-[50px] px-6">
              Buscar filas →
            </MagneticButton>
            <MagneticButton
              href="/entrar"
              variant="secondary"
              className="h-[50px] px-6"
            >
              Entrar na minha conta
            </MagneticButton>
          </div>
        </SpotlightCard>
      </div>
    );
  }

  if (
    ticket.status === "CANCELLED" ||
    ticket.status === "NO_SHOW" ||
    ticket.status === "DONE"
  ) {
    const title =
      ticket.status === "CANCELLED"
        ? "Você saiu da fila"
        : ticket.status === "NO_SHOW"
        ? "Sua chamada passou"
        : "Atendimento encerrado";

    const subtitle =
      ticket.status === "CANCELLED"
        ? "Sua vaga foi liberada. Você pode entrar novamente quando quiser."
        : ticket.status === "NO_SHOW"
        ? "Ausência registrada pela equipe. Caso ainda precise, entre novamente na fila."
        : `Obrigado por usar o Fila Zero na ${ticket.establishment.name}.`;

    return (
      <div className="flex flex-col gap-5">
        <ConnectionBanner hasError={fetchError} />
        <SpotlightCard
          tone="panel"
          interactive={false}
          className="max-w-[680px] flex flex-col gap-4"
        >
          <Badge className="w-fit">
            {ticket.status === "NO_SHOW" ? "AUSÊNCIA REGISTRADA" : "FILA ENCERRADA"}
          </Badge>
          <h1 className="text-[32px] font-bold text-[#071B2B]">{title}</h1>
          <p className="text-[15px] text-[rgba(7,27,43,0.76)]">{subtitle}</p>
          <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.12)] p-4">
            <p className="text-[14px] font-semibold text-[#071B2B]">
              {ticket.establishment.name} · {ticket.service.name}
            </p>
            <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-1">
              Código da chamada: {ticket.code} · {ticket.guestName}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <MagneticButton
              href={`/lugar/${ticket.establishment.slug}`}
              className="h-[50px] px-6"
            >
              Ver o estabelecimento
            </MagneticButton>
            <MagneticButton
              href="/"
              variant="secondary"
              className="h-[50px] px-6"
            >
              Voltar ao início
            </MagneticButton>
          </div>
        </SpotlightCard>
      </div>
    );
  }

  if (ticket.status === "CALLED" || ticket.status === "IN_SERVICE") {
    return (
      <div className="flex flex-col gap-6">
        <ConnectionBanner hasError={fetchError} />

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
        >
          <SpotlightCard
            tone="active"
            interactive={false}
            className="max-w-[780px] flex flex-col gap-5 p-7 md:p-9"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Badge variant="dark">
                ●{" "}
                {ticket.status === "IN_SERVICE"
                  ? "ATENDIMENTO INICIADO"
                  : "É SUA VEZ"}
              </Badge>
              <span className="text-[13px] font-semibold text-[#071B2B]">
                {ticket.establishment.name} · {ticket.service.name}
              </span>
            </div>

            <div>
              <h1 className="text-[34px] md:text-[42px] font-bold text-[#071B2B] leading-[1.1]">
                {ticket.status === "IN_SERVICE"
                  ? "Atendimento em andamento."
                  : "Chegou sua vez!"}
              </h1>
              <p className="text-[17px] text-[rgba(7,27,43,0.76)] mt-2">
                {ticket.status === "IN_SERVICE"
                  ? `Você já está sendo atendido por ${ticket.establishment.name}.`
                  : `A equipe da ${ticket.establishment.name} está pronta para atender você. Dirija-se à recepção.`}
              </p>
            </div>

            <div className="rounded-[20px] bg-[#071B2B] text-[#EEEEEE] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-bold tracking-wider text-[#B9E4E8]">
                  CHAMADO AGORA
                </p>
                <p className="text-[38px] font-bold leading-tight mt-1 tabular-nums">
                  {ticket.code}
                </p>
              </div>
              <div className="flex flex-col sm:items-end gap-2">
                <p className="font-semibold text-[#EEEEEE]">{ticket.guestName}</p>
                <p className="text-[13px] text-[#B9E4E8]">
                  Mostre seu código da fila ao chegar.
                </p>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-white/10 hover:bg-white/20 text-[12px] font-semibold w-fit"
                >
                  {copiedCode ? (
                    <>
                      <Check className="size-3.5" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" /> Copiar código
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <Link
                href={`/lugar/${ticket.establishment.slug}`}
                className="text-[14px] font-semibold text-[#071B2B] hover:text-[#167D8D] underline underline-offset-4 transition-colors"
              >
                Ver orientações do estabelecimento
              </Link>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    );
  }

  const isAlmostTurn = ticket.peopleAhead <= 1;
  const visibleWaiters = Math.min(ticket.peopleAhead, 4);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${ticket.establishment.address}, ${ticket.establishment.neighborhood}, ${ticket.establishment.city}`
  )}`;

  return (
    <div className="flex flex-col gap-[26px]">
      <ConnectionBanner hasError={fetchError} />

      {/* Título e ação sair */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Badge className="w-fit">
            {isAlmostTurn
              ? "● SUA VEZ ESTÁ CHEGANDO"
              : ticket.isReturn
              ? "● FILA DE RETORNO ATIVA"
              : "● SUA FILA ESTÁ ATIVA"}
          </Badge>
          <h1 className="text-[32px] md:text-[40px] font-bold text-[#071B2B] leading-[1.1]">
            {isAlmostTurn
              ? "Prepare-se!"
              : ticket.isReturn
              ? "Você está na fila de retorno."
              : "Você está na fila."}
          </h1>
          <p className="text-[17px] md:text-[18px] text-[rgba(7,27,43,0.68)]">
            {isAlmostTurn
              ? ticket.peopleAhead === 0
                ? "Você é o próximo a ser chamado."
                : "Falta só 1 pessoa para chamar você."
              : "Pode continuar seu dia. A gente acompanha por você."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[14px]">
          <div className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] rounded-[14px] px-3 py-1.5">
            <Volume2 className="size-4 text-[#167D8D]" />
            <span className="text-[13px] font-semibold text-[#071B2B]">
              Som ao chamar
            </span>
            <Switch
              checked={soundEnabled}
              onChange={setSoundEnabled}
              label="Ativar aviso sonoro ao chamar"
            />
          </div>

          <button
            type="button"
            onClick={() => setLeaveDialogOpen(true)}
            className="font-semibold text-[#071B2B] underline underline-offset-4 hover:text-[#167D8D]"
          >
            Sair da fila
          </button>
        </div>
      </section>

      {/* Card central */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-[28px] items-start">
        <SpotlightCard
          tone="white"
          interactive={false}
          className="lg:col-span-5 flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[18px] font-bold text-[#071B2B]">
                {ticket.establishment.name}
              </p>
              <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                {ticket.service.name} · {ticket.guestName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => poll(true)}
              title="Atualizar agora"
              className="size-9 rounded-[12px] bg-[#F2F4F5] hover:bg-[#E5F4F6] text-[#167D8D] inline-flex items-center justify-center transition-colors"
            >
              <RefreshCw
                className={`size-4 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2 py-1">
            <span className="text-[24px] font-semibold text-[#167D8D]">~</span>
            <CountUp
              value={ticket.estimatedWait}
              className="text-[64px] md:text-[72px] font-bold text-[#167D8D] leading-none"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-[20px] font-semibold text-[#071B2B]">min</span>
              <span className="text-[14px] text-[rgba(7,27,43,0.68)]">
                estimados
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="inline-flex items-center gap-2 font-semibold text-[#071B2B]">
                <LiveDot /> Atualizado agora
              </span>
            </div>
            <LinearProgress progress={cycleProgress} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <MagneticButton
              onClick={handleOnTheWay}
              disabled={ticket.onTheWay || busy === "way"}
              variant={ticket.onTheWay ? "ice" : "primary"}
              className="h-[50px] px-5"
            >
              {ticket.onTheWay
                ? "✓ A caminho sinalizado"
                : busy === "way"
                ? "Enviando..."
                : "Estou a caminho →"}
            </MagneticButton>

            <button
              type="button"
              onClick={handleToggleNotify}
              disabled={busy === "notify"}
              className={`inline-flex items-center gap-1.5 h-[50px] px-4 rounded-[14px] border text-[13px] font-semibold transition-all hover:-translate-y-[1px] ${
                ticket.notifyEnabled
                  ? "bg-[#E5F4F6] border-[#167D8D] text-[#071B2B]"
                  : "bg-[#FFFFFF] border-[rgba(7,27,43,0.14)] text-[#071B2B] hover:border-[#167D8D]"
              }`}
            >
              <Bell className="size-4 text-[#167D8D]" />
              {busy === "notify"
                ? "Salvando..."
                : ticket.notifyEnabled
                ? "✓ Avisos ativos"
                : "Avisar quando estiver perto"}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[rgba(7,27,43,0.08)]">
            <Link
              href="/minha-fila/avisos"
              className="text-[13px] font-semibold text-[#071B2B] hover:text-[#167D8D] transition-colors"
            >
              Personalizar alertas
            </Link>
            <Link
              href="/minha-fila/opcoes"
              className="text-[13px] font-semibold text-[rgba(7,27,43,0.68)] hover:text-[#071B2B] underline underline-offset-4 transition-colors"
            >
              Opções da fila
            </Link>
          </div>
        </SpotlightCard>

        {/* Visualizador de posição */}
        <div className="lg:col-span-7">
          <SpotlightCard
            tone="panel"
            interactive={false}
            className="p-[24px] md:p-[28px] flex flex-col gap-6"
          >
            <div className="flex items-center justify-between text-[12px] font-bold">
              <span className="text-[rgba(7,27,43,0.68)]">ATENDIMENTO</span>
              <span className="text-[#071B2B]">SUA POSIÇÃO</span>
            </div>

            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
              <div className="flex flex-col items-center gap-2 shrink-0">
                <Badge>✓</Badge>
                <span className="text-[12px] text-[rgba(7,27,43,0.68)]">
                  Atendido
                </span>
              </div>

              <div className="h-[3px] flex-1 min-w-[20px] bg-[rgba(22,125,141,0.35)]" />

              <AnimatedList className="flex items-center gap-2.5">
                {Array.from({ length: visibleWaiters }).map((_, i) => (
                  <AnimatedListItem
                    key={`waiter-${i}`}
                    itemKey={`waiter-${i}`}
                    index={i}
                    className="flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <QueueAvatar
                      index={i}
                      size="md"
                      showPosition={i + 1}
                      label={`Pessoa ${i + 1} à frente`}
                    />
                  </AnimatedListItem>
                ))}
              </AnimatedList>

              {ticket.peopleAhead > 4 && (
                <span className="inline-flex items-center justify-center h-9 px-2.5 rounded-full bg-[#B9E4E8] text-[12px] font-bold text-[#071B2B] tabular-nums shrink-0">
                  +{ticket.peopleAhead - 4}
                </span>
              )}

              <div className="h-[3px] flex-1 min-w-[20px] rounded-full bg-gradient-to-r from-[#B9E4E8] to-[#167D8D]" />

              <div className="relative flex flex-col items-center gap-1.5 shrink-0">
                <span
                  aria-hidden="true"
                  className="animate-pulse-ring absolute top-0 size-12 rounded-full bg-[#167D8D]/25"
                />
                <QueueAvatar isYou size="lg" label="Sua posição na fila" />
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#071B2B] text-[#FFFFFF] text-[11px] font-bold tracking-tight">
                  Você
                </span>
              </div>

              <div className="h-[3px] flex-1 min-w-[20px] bg-[rgba(22,125,141,0.35)]" />

              <div className="flex flex-col items-center gap-2 shrink-0">
                <Badge>✦</Badge>
                <span className="text-[11px] text-[rgba(7,27,43,0.68)]">
                  Sua vez
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px] font-semibold text-[#071B2B] tabular-nums">
                {ticket.peopleAhead === 0
                  ? "Nenhuma pessoa na sua frente — você é o próximo!"
                  : ticket.peopleAhead === 1
                  ? "1 pessoa na sua frente"
                  : `${ticket.peopleAhead} pessoas na sua frente`}
              </p>
              <Badge>Atualiza automaticamente</Badge>
            </div>

            <div className="rounded-[20px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] p-4 flex flex-wrap items-center gap-3">
              <Badge>DICA</Badge>
              <p className="text-[15px] font-semibold text-[#071B2B]">
                Quando restar 1 pessoa, venha para o local.
              </p>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* Rodapé contexto fila */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
        <SpotlightCard
          tone="white"
          className="p-[18px] flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-[14px]">
            <Badge>
              <MapPin className="size-4" />
            </Badge>
            <div>
              <p className="text-[16px] font-semibold text-[#071B2B]">
                {ticket.establishment.name}
              </p>
              <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                {ticket.establishment.address} · {ticket.establishment.neighborhood}
              </p>
            </div>
          </div>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[14px] font-semibold text-[#071B2B] hover:text-[#167D8D] whitespace-nowrap"
          >
            Abrir mapa →
          </a>
        </SpotlightCard>

        <SpotlightCard
          tone="white"
          className="p-[18px] flex items-center justify-between gap-4"
        >
          <div>
            <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
              SEU CÓDIGO
            </p>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-2 text-[22px] font-bold text-[#071B2B] mt-0.5 tabular-nums hover:text-[#167D8D]"
            >
              {ticket.code}
              {copiedCode ? (
                <Check className="size-4 text-[#167D8D]" />
              ) : (
                <Copy className="size-4 text-[rgba(7,27,43,0.45)]" />
              )}
            </button>
          </div>
          <MagneticButton
            variant="ice"
            onClick={handleOpenShare}
            className="h-[40px] px-4 text-[13px]"
          >
            <Share2 className="size-4" />
            Compartilhar
          </MagneticButton>
        </SpotlightCard>
      </section>

      {/* Dialog rápido: Sair da fila */}
      <Dialog
        open={leaveDialogOpen}
        onClose={() => setLeaveDialogOpen(false)}
        badge="SUA FILA"
        title="Sair da fila?"
        description="Ao sair, você libera sua vaga e perde sua posição atual."
        footer={
          <>
            <MagneticButton
              variant="secondary"
              onClick={() => setLeaveDialogOpen(false)}
              className="h-[44px] px-5"
            >
              Continuar na fila
            </MagneticButton>
            <MagneticButton
              onClick={handleConfirmLeave}
              disabled={busy === "leave"}
              className="h-[44px] px-5"
            >
              {busy === "leave" ? "Liberando..." : "Confirmar saída"}
            </MagneticButton>
          </>
        }
      >
        <div className="rounded-[16px] bg-[#F2F4F5] border border-[rgba(7,27,43,0.10)] p-4">
          <p className="font-bold text-[#071B2B]">{ticket.establishment.name}</p>
          <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-1">
            Código {ticket.code} · {ticket.service.name}
          </p>
        </div>
      </Dialog>

      {/* Drawer rápido: Compartilhar fila */}
      <Drawer
        open={shareDrawerOpen}
        onClose={() => setShareDrawerOpen(false)}
        title="Compartilhar minha fila"
        subtitle="Quem abrir o link pode acompanhar sua posição ao vivo."
      >
        <div className="flex flex-col gap-5">
          <div className="rounded-[18px] bg-[#E5F4F6] border border-[#167D8D]/40 p-4">
            <p className="text-[12px] font-bold text-[#071B2B]">
              LINK DE ACOMPANHAMENTO
            </p>
            <p className="text-[14px] font-semibold text-[#167D8D] break-all mt-1">
              {shareToken ? `/f/${shareToken}` : "Gerando link..."}
            </p>
            <p className="text-[12px] text-[rgba(7,27,43,0.68)] mt-2">
              O link expira automaticamente quando você for chamado ou sair da fila.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <MagneticButton
              onClick={handleCopyShareUrl}
              disabled={!shareToken}
              className="h-[48px] w-full"
            >
              {copiedShare ? "✓ Link copiado!" : "Copiar link de acompanhamento"}
            </MagneticButton>

            {shareToken && (
              <MagneticButton
                href={`/f/${shareToken}`}
                variant="secondary"
                className="h-[48px] w-full"
              >
                Ver como o link aparece →
              </MagneticButton>
            )}

            {shareToken && (
              <button
                type="button"
                onClick={handleRevokeShare}
                className="mt-2 text-[13px] font-semibold text-[rgba(7,27,43,0.68)] hover:text-[#071B2B] underline underline-offset-4"
              >
                Encerrar compartilhamento
              </button>
            )}
          </div>
        </div>
      </Drawer>
    </div>
  );
}
