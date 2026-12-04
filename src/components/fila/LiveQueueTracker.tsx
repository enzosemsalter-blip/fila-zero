"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Badge, Card, LiveDot } from "@/components/ui/Primitives";
import { ConnectionBanner } from "@/components/ui/ConnectionBanner";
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

export function LiveQueueTracker({
  initialTicket,
}: {
  initialTicket: TicketLiveDTO | null;
}) {
  const [ticket, setTicket] = useState<TicketLiveDTO | null>(initialTicket);
  const [fetchError, setFetchError] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [demoFeedback, setDemoFeedback] = useState<string | null>(null);
  const notifiedKeyRef = useRef<string | null>(null);

  const poll = useCallback(async () => {
    try {
      const res = await fetch("/api/tickets/active", { cache: "no-store" });
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      setTicket(data.ticket ?? null);
      setFetchError(false);
    } catch {
      setFetchError(true);
    }
  }, []);

  useEffect(() => {
    const id = setInterval(poll, 4000);
    return () => clearInterval(id);
  }, [poll]);

  useEffect(() => {
    if (!ticket || !ticket.notifyEnabled) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const triggerKey =
      ticket.status === "CALLED"
        ? `called-${ticket.id}`
        : ticket.status === "WAITING" && ticket.peopleAhead <= 1
        ? `near-${ticket.id}-${ticket.peopleAhead}`
        : null;

    if (triggerKey && notifiedKeyRef.current !== triggerKey) {
      notifiedKeyRef.current = triggerKey;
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
  }, [ticket]);

  async function handleOnTheWay() {
    if (!ticket) return;
    setBusy("way");
    try {
      await fetch(`/api/tickets/${ticket.id}/on-the-way`, { method: "POST" });
      await poll();
    } finally {
      setBusy(null);
    }
  }

  async function handleAdvanceDemo() {
    if (!ticket) return;
    setBusy("demo");
    try {
      const res = await fetch("/api/demo/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: ticket.establishment.slug }),
      });
      const data = await res.json();
      setDemoFeedback(data.message ?? null);
      await poll();
    } finally {
      setBusy(null);
    }
  }

  if (!ticket) {
    return (
      <div className="flex flex-col gap-5">
        <ConnectionBanner hasError={fetchError} />
        <Card tone="base" className="max-w-[640px] flex flex-col gap-4">
          <Badge className="w-fit">SUA FILA</Badge>
          <h1 className="text-[32px] font-bold text-[#071B2B]">
            Nenhuma fila ativa
          </h1>
          <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
            Você ainda não entrou em nenhuma fila neste navegador. Escolha um estabelecimento para acompanhar a espera ao vivo.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center h-[52px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
            >
              Buscar filas →
            </Link>
            <Link
              href="/entrar"
              className="inline-flex items-center justify-center h-[52px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
            >
              Entrar na minha conta
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // Estados terminais (CANCELLED, NO_SHOW, DONE)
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
        <Card tone="panel" className="max-w-[680px] flex flex-col gap-4">
          <Badge className="w-fit">
            {ticket.status === "NO_SHOW" ? "AUSÊNCIA REGISTRADA" : "FILA ENCERRADA"}
          </Badge>
          <h1 className="text-[32px] font-bold text-[#071B2B]">{title}</h1>
          <p className="text-[15px] text-[rgba(7,27,43,0.76)]">{subtitle}</p>
          <div className="rounded-[16px] bg-[#EEEEEE] border border-[rgba(7,27,43,0.2)] p-4">
            <p className="text-[14px] font-semibold text-[#071B2B]">
              {ticket.establishment.name} · {ticket.service.name}
            </p>
            <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-1">
              Código da chamada: {ticket.code} · {ticket.guestName}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/lugar/${ticket.establishment.slug}`}
              className="inline-flex items-center justify-center h-[50px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
            >
              Ver o estabelecimento
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-[50px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
            >
              Voltar ao início
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // Estado CALLED / IN_SERVICE ("É sua vez!")
  if (ticket.status === "CALLED" || ticket.status === "IN_SERVICE") {
    return (
      <div className="flex flex-col gap-6">
        <ConnectionBanner hasError={fetchError} />

        <Card tone="active" className="max-w-[760px] flex flex-col gap-5 p-7 md:p-9">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Badge variant="dark">
              ● {ticket.status === "IN_SERVICE" ? "ATENDIMENTO INICIADO" : "É SUA VEZ"}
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
              <p className="text-[38px] font-bold leading-tight mt-1">
                {ticket.code}
              </p>
            </div>
            <div className="text-[14px] text-[#B9E4E8]">
              <p className="font-semibold text-[#EEEEEE]">{ticket.guestName}</p>
              <p>Mostre seu código da fila ao chegar.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <Link
              href={`/lugar/${ticket.establishment.slug}`}
              className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4"
            >
              Ver orientações do estabelecimento
            </Link>
            <button
              type="button"
              onClick={handleAdvanceDemo}
              disabled={busy === "demo"}
              className="text-[14px] font-semibold text-[#167D8D] underline underline-offset-4"
            >
              {busy === "demo" ? "Avançando..." : "Simular próximo passo (demo)"}
            </button>
          </div>

          {demoFeedback && (
            <p className="text-[13px] font-semibold text-[#071B2B] bg-[#EEEEEE] rounded-[12px] px-4 py-2">
              {demoFeedback}
            </p>
          )}
        </Card>
      </div>
    );
  }

  // Estado WAITING (normal ou quase sua vez)
  const isAlmostTurn = ticket.peopleAhead <= 1;
  const visibleWaiters = Math.min(ticket.peopleAhead, 4);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${ticket.establishment.address}, ${ticket.establishment.neighborhood}, ${ticket.establishment.city}`
  )}`;

  return (
    <div className="flex flex-col gap-[28px]">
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

        <div className="flex items-center gap-3 text-[14px]">
          <span className="text-[rgba(7,27,43,0.68)]">Precisa cancelar?</span>
          <Link
            href="/minha-fila/sair"
            className="font-semibold text-[#071B2B] underline underline-offset-4"
          >
            Sair da fila
          </Link>
        </div>
      </section>

      {/* Card central */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-[28px] items-start">
        <div className="lg:col-span-5 flex flex-col gap-3">
          <p className="text-[18px] font-semibold text-[#071B2B]">
            {ticket.establishment.name}
          </p>
          <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
            {ticket.service.name} · {ticket.guestName}
          </p>

          <div className="flex items-center gap-2 py-2">
            <span className="text-[24px] font-semibold text-[#167D8D]">~</span>
            <span className="text-[64px] md:text-[72px] font-bold text-[#167D8D] leading-none">
              {ticket.estimatedWait}
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-[20px] font-semibold text-[#071B2B]">min</span>
              <span className="text-[14px] text-[rgba(7,27,43,0.68)]">
                estimados
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LiveDot />
            <span className="text-[13px] font-semibold text-[#071B2B]">
              Atualizado agora (a cada 4s)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleOnTheWay}
              disabled={ticket.onTheWay || busy === "way"}
              className={`h-[52px] px-6 rounded-[16px] text-[15px] font-semibold transition-all ${
                ticket.onTheWay
                  ? "bg-[#B9E4E8] border border-[#167D8D] text-[#071B2B]"
                  : "bg-[#071B2B] text-[#EEEEEE] hover:opacity-95"
              }`}
            >
              {ticket.onTheWay
                ? "✓ A caminho sinalizado"
                : busy === "way"
                ? "Enviando..."
                : "Estou a caminho →"}
            </button>

            <Link
              href="/minha-fila/avisos"
              className="text-[14px] font-semibold text-[#071B2B] hover:underline"
            >
              {ticket.notifyEnabled
                ? "Avisos ativados ●"
                : "Avisar quando estiver perto ●"}
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2">
            <button
              type="button"
              onClick={handleAdvanceDemo}
              disabled={busy === "demo"}
              className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 text-left"
            >
              {busy === "demo" ? "Avançando fila..." : "Simular avanço da fila"}
            </button>
            <Link
              href="/minha-fila/opcoes"
              className="text-[14px] font-semibold text-[rgba(7,27,43,0.68)] underline underline-offset-4"
            >
              Opções da fila
            </Link>
          </div>

          {demoFeedback && (
            <p className="text-[13px] font-semibold text-[#071B2B] bg-[#B9E4E8] rounded-[12px] px-3 py-2 mt-1">
              {demoFeedback}
            </p>
          )}
        </div>

        {/* Visualizador de posição */}
        <div className="lg:col-span-7">
          <Card tone="panel" className="p-[24px] md:p-[28px] flex flex-col gap-6">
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

              <div className="h-[3px] flex-1 min-w-[24px] bg-[rgba(22,125,141,0.38)]" />

              {Array.from({ length: visibleWaiters }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-[48px]"
                >
                  <img
                    src="/assets/pessoa-na-fila.svg"
                    alt="Pessoa"
                    width={32}
                    height={40}
                  />
                  <span className="text-[11px] text-[rgba(7,27,43,0.68)]">
                    Pessoa
                  </span>
                </div>
              ))}

              {ticket.peopleAhead > 4 && (
                <Badge>+{ticket.peopleAhead - 4}</Badge>
              )}

              <div className="h-[3px] flex-1 min-w-[24px] bg-[#167D8D]" />

              <div className="flex flex-col items-center gap-1.5 shrink-0 w-[52px]">
                <img
                  src="/assets/avatar-voce.svg"
                  alt="Você"
                  width={44}
                  height={48}
                />
                <span className="text-[12px] font-bold text-[#071B2B]">
                  Você
                </span>
              </div>

              <div className="h-[3px] flex-1 min-w-[24px] bg-[rgba(22,125,141,0.38)]" />

              <div className="flex flex-col items-center gap-2 shrink-0">
                <Badge>✦</Badge>
                <span className="text-[11px] text-[rgba(7,27,43,0.68)]">
                  Sua vez
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px] font-semibold text-[#071B2B]">
                {ticket.peopleAhead === 0
                  ? "Nenhuma pessoa na sua frente — você é o próximo!"
                  : ticket.peopleAhead === 1
                  ? "1 pessoa na sua frente"
                  : `${ticket.peopleAhead} pessoas na sua frente`}
              </p>
              <Badge>Atualiza automaticamente</Badge>
            </div>

            <div className="rounded-[24px] bg-[rgba(185,228,232,0.34)] border border-[rgba(7,27,43,0.23)] p-4 flex flex-wrap items-center gap-3">
              <Badge>DICA</Badge>
              <p className="text-[15px] font-semibold text-[#071B2B]">
                Quando restar 1 pessoa, venha para o local.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* Rodapé contexto fila */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
        <Card tone="base" className="p-[18px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-[14px]">
            <Badge>⌖</Badge>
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
            className="text-[14px] font-semibold text-[#071B2B] hover:underline whitespace-nowrap"
          >
            Abrir mapa →
          </a>
        </Card>

        <Card tone="base" className="p-[18px] flex items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
              SEU CÓDIGO
            </p>
            <p className="text-[20px] font-bold text-[#071B2B] mt-1">
              {ticket.code}
            </p>
          </div>
          <Link
            href="/minha-fila/compartilhar"
            className="inline-flex items-center justify-center h-[36px] px-4 rounded-[16px] bg-[#B9E4E8] text-[13px] font-semibold text-[#071B2B] hover:opacity-90"
          >
            Compartilhar
          </Link>
        </Card>
      </section>
    </div>
  );
}
