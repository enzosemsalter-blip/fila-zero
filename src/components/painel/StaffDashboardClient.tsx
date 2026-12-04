"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Card, LiveDot, QueueAvatarRow } from "@/components/ui/Primitives";
import { ConnectionBanner } from "@/components/ui/ConnectionBanner";
import type { QueueStatus, TicketStatus } from "@/lib/validators";

export interface DashboardDTO {
  establishment: {
    id: number;
    name: string;
    slug: string;
    address: string;
    neighborhood: string;
    city: string;
    codePrefix: string;
    isOpen: boolean;
  };
  queue: {
    id: number;
    status: QueueStatus;
    maxSize: number;
    avgMinutesPerPerson: number;
    effectiveAvgMinutes: number;
    trend: "estável" | "rápido" | "lento";
    waitingCount: number;
  };
  services: { id: number; name: string; avgMinutes: number }[];
  waitingList: {
    id: number;
    position: number;
    code: string;
    guestName: string;
    serviceName: string;
    status: TicketStatus;
    onTheWay: boolean;
    waitedMinutes: number;
    joinedAt: string;
  }[];
  activeTickets: {
    id: number;
    code: string;
    guestName: string;
    serviceName: string;
    status: TicketStatus;
    onTheWay: boolean;
    calledAt: string | null;
    startedAt: string | null;
  }[];
}

export function StaffDashboardClient({
  initialData,
}: {
  initialData: DashboardDTO;
}) {
  const [data, setData] = useState<DashboardDTO>(initialData);
  const [fetchError, setFetchError] = useState(false);
  const [confirmCallTicketId, setConfirmCallTicketId] = useState<number | null>(null);
  const [confirmNoShowId, setConfirmNoShowId] = useState<number | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const slug = data.establishment.slug;

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/painel/${slug}`, { cache: "no-store" });
      if (!res.ok) throw new Error("poll failed");
      const json = (await res.json()) as DashboardDTO;
      setData(json);
      setFetchError(false);
    } catch {
      setFetchError(true);
    }
  }, [slug]);

  useEffect(() => {
    const id = setInterval(refresh, 4000);
    return () => clearInterval(id);
  }, [refresh]);

  async function runTicketAction(
    ticketId: number,
    action: "call" | "start" | "finish" | "no-show",
    successMsg: string
  ) {
    setBusy(true);
    try {
      const res = await fetch(`/api/painel/${slug}/tickets/${ticketId}/${action}`, {
        method: "POST",
      });
      if (res.ok) {
        setBannerMessage(successMsg);
        setConfirmCallTicketId(null);
        setConfirmNoShowId(null);
        await refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  const nextPerson = data.waitingList[0] ?? null;
  const activeCall = data.activeTickets[0] ?? null;
  const isPaused = data.queue.status === "PAUSED";

  const confirmingCallTicket = data.waitingList.find(
    (t) => t.id === confirmCallTicketId
  );
  const confirmingNoShowTicket = data.activeTickets.find(
    (t) => t.id === confirmNoShowId
  );

  return (
    <div className="flex flex-col gap-[26px]">
      <ConnectionBanner hasError={fetchError} />

      {/* Cabeçalho do painel */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] md:text-[32px] font-bold text-[#071B2B]">
            Bom dia, {data.establishment.name}
          </h1>
          <p className="text-[16px] text-[rgba(7,27,43,0.68)] mt-1">
            {isPaused
              ? "Novas entradas pausadas. Você pode seguir chamando quem já está na fila."
              : "Sua fila está andando bem. Veja quem está esperando."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-[14px]">
          <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#071B2B]">
            <LiveDot />
            {isPaused ? "Fila pausada" : "Fila aberta"}
          </span>
          <Link
            href="/painel/adicionar"
            className="inline-flex items-center justify-center h-[52px] px-5 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[15px] font-semibold text-[#071B2B] hover:bg-[#B9E4E8] transition-colors"
          >
            ＋ Adicionar pessoa
          </Link>
        </div>
      </section>

      {bannerMessage && (
        <div className="rounded-[18px] bg-[#B9E4E8] border border-[#167D8D] px-5 py-4 flex items-center justify-between gap-4">
          <p className="text-[15px] font-semibold text-[#071B2B]">
            {bannerMessage}
          </p>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-[13px] font-bold text-[#071B2B] underline"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Confirmações inline (Chamar / Ausência) */}
      {confirmingCallTicket && (
        <Card tone="active" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge variant="dark">CHAMAR A PRÓXIMA PESSOA?</Badge>
            <h2 className="text-[22px] font-bold text-[#071B2B] mt-2">
              {confirmingCallTicket.guestName} ({confirmingCallTicket.code})
            </h2>
            <p className="text-[14px] text-[rgba(7,27,43,0.76)]">
              {confirmingCallTicket.serviceName} · Na fila há{" "}
              {confirmingCallTicket.waitedMinutes} min
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runTicketAction(
                  confirmingCallTicket.id,
                  "call",
                  `${confirmingCallTicket.guestName} foi chamada e recebeu o aviso da fila (Código ${confirmingCallTicket.code}).`
                )
              }
              className="h-[48px] px-6 rounded-[14px] bg-[#071B2B] text-[#EEEEEE] text-[14px] font-semibold"
            >
              Confirmar chamada →
            </button>
            <button
              type="button"
              onClick={() => setConfirmCallTicketId(null)}
              className="h-[48px] px-5 rounded-[14px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[14px] font-semibold"
            >
              Cancelar
            </button>
          </div>
        </Card>
      )}

      {confirmingNoShowTicket && (
        <Card tone="active" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge variant="dark">CONFIRMAR AUSÊNCIA?</Badge>
            <h2 className="text-[22px] font-bold text-[#071B2B] mt-2">
              {confirmingNoShowTicket.guestName} ({confirmingNoShowTicket.code})
            </h2>
            <p className="text-[14px] text-[rgba(7,27,43,0.76)]">
              A pessoa será retirada da chamada atual para você seguir com a fila.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runTicketAction(
                  confirmingNoShowTicket.id,
                  "no-show",
                  `Ausência registrada para ${confirmingNoShowTicket.guestName}.`
                )
              }
              className="h-[48px] px-6 rounded-[14px] bg-[#071B2B] text-[#EEEEEE] text-[14px] font-semibold"
            >
              Confirmar ausência
            </button>
            <button
              type="button"
              onClick={() => setConfirmNoShowId(null)}
              className="h-[48px] px-5 rounded-[14px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[14px] font-semibold"
            >
              Voltar ao atendimento
            </button>
          </div>
        </Card>
      )}

      {/* Atendimento em andamento / chamado */}
      {activeCall && (
        <Card tone="panel" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge variant="dark">
              {activeCall.status === "IN_SERVICE"
                ? "ATENDIMENTO INICIADO"
                : "ATENDIMENTO EM ANDAMENTO (CHAMADO)"}
            </Badge>
            <h2 className="text-[24px] font-bold text-[#071B2B] mt-2">
              {activeCall.guestName} · {activeCall.code}
            </h2>
            <p className="text-[14px] text-[rgba(7,27,43,0.76)]">
              {activeCall.serviceName}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {activeCall.status === "CALLED" && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runTicketAction(
                      activeCall.id,
                      "start",
                      `Atendimento de ${activeCall.guestName} iniciado.`
                    )
                  }
                  className="h-[48px] px-5 rounded-[14px] bg-[#071B2B] text-[#EEEEEE] text-[14px] font-semibold"
                >
                  Iniciar atendimento →
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmNoShowId(activeCall.id)}
                  className="h-[48px] px-5 rounded-[14px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[14px] font-semibold"
                >
                  Marcar ausência
                </button>
              </>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runTicketAction(
                  activeCall.id,
                  "finish",
                  `Atendimento encerrado. A fila foi atualizada e está pronta para a próxima chamada.`
                )
              }
              className="h-[48px] px-5 rounded-[14px] bg-[#167D8D] text-[#EEEEEE] text-[14px] font-semibold"
            >
              Encerrar atendimento ✓
            </button>
          </div>
        </Card>
      )}

      {/* Métricas do negócio */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card tone="base" className="p-[20px] flex flex-col gap-3">
          <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
            NA FILA AGORA
          </p>
          <div className="flex items-center gap-3">
            <span className="text-[36px] font-bold text-[#071B2B] leading-none">
              {String(data.queue.waitingCount).padStart(2, "0")}
            </span>
            <Badge>
              {data.queue.waitingCount === 1 ? "pessoa" : "pessoas"}
            </Badge>
          </div>
          <QueueAvatarRow count={data.queue.waitingCount} maxShow={4} />
        </Card>

        <Card tone="base" className="p-[20px] flex flex-col gap-3">
          <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
            ESPERA MÉDIA
          </p>
          <div className="flex items-center gap-3">
            <span className="text-[30px] font-bold text-[#167D8D] leading-none">
              {data.queue.effectiveAvgMinutes} min
            </span>
            <Badge>{data.queue.trend}</Badge>
          </div>
          <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
            Nos últimos 30 minutos
          </p>
        </Card>

        <Card tone="panel" className="p-[20px] flex flex-col gap-2">
          <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
            PRÓXIMA AÇÃO
          </p>
          <h2 className="text-[22px] font-bold text-[#071B2B]">
            {nextPerson ? "Pronto para atender?" : "Fila livre"}
          </h2>
          <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
            {nextPerson
              ? `${nextPerson.guestName.split(" ")[0]} é a próxima. Chame pela lista abaixo.`
              : "Assim que alguém entrar na fila, aparecerá abaixo."}
          </p>
        </Card>
      </section>

      {/* Lista de espera + Painel lateral */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-[22px] items-start">
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[22px] font-bold text-[#071B2B]">
                Pessoas aguardando
              </h2>
              <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                Toque em “Chamar” quando estiver pronto.
              </p>
            </div>
            <Badge>
              {data.queue.waitingCount}{" "}
              {data.queue.waitingCount === 1 ? "pessoa" : "pessoas"}
            </Badge>
          </div>

          {data.waitingList.length === 0 ? (
            <Card tone="base" className="flex flex-col gap-3">
              <h3 className="text-[22px] font-bold text-[#071B2B]">
                Ninguém aguardando
              </h3>
              <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                Assim que alguém entrar na fila, a pessoa aparecerá no painel.
              </p>
              <div className="flex gap-3 pt-1">
                <Link
                  href="/painel/adicionar"
                  className="inline-flex items-center justify-center h-[44px] px-5 rounded-[14px] bg-[#071B2B] text-[#EEEEEE] text-[14px] font-semibold"
                >
                  ＋ Adicionar pessoa
                </Link>
              </div>
            </Card>
          ) : (
            data.waitingList.map((person, index) => {
              const isNext = index === 0;
              return (
                <div
                  key={person.id}
                  className={`rounded-[24px] p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isNext
                      ? "bg-[rgba(185,228,232,0.65)] border-[rgba(22,125,141,0.65)]"
                      : "bg-[#EEEEEE] border-[rgba(7,27,43,0.23)]"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Badge variant={isNext ? "dark" : "ice"}>
                      {String(person.position).padStart(2, "0")}
                    </Badge>
                    <div>
                      <p className="text-[16px] font-semibold text-[#071B2B]">
                        {person.guestName}
                      </p>
                      <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
                        {person.serviceName} · {person.code}
                        {person.onTheWay ? " · A caminho" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-5 justify-between sm:justify-end">
                    <span className="text-[13px] text-[rgba(7,27,43,0.68)]">
                      Chegou há {person.waitedMinutes} min
                    </span>
                    <Badge>{isNext ? "PRÓXIMA" : "AGUARDANDO"}</Badge>
                    <button
                      type="button"
                      onClick={() => setConfirmCallTicketId(person.id)}
                      className={`h-[46px] px-5 rounded-[14px] text-[14px] font-semibold ${
                        isNext
                          ? "bg-[#071B2B] text-[#EEEEEE]"
                          : "bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] hover:bg-[#B9E4E8]"
                      }`}
                    >
                      Chamar →
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Painel lateral SEU ESPAÇO */}
        <aside className="lg:col-span-4">
          <Card tone="base" className="flex flex-col gap-4">
            <Badge className="w-fit">SEU ESPAÇO</Badge>
            <h3 className="text-[24px] font-bold text-[#071B2B] leading-tight">
              Fila mais clara para todo mundo.
            </h3>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              As pessoas acompanham a fila e sua equipe chama a próxima.
            </p>

            <div className="pt-2 border-t border-[rgba(7,27,43,0.12)] flex flex-col gap-3 text-[14px]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#071B2B]">
                  ● Tempo médio por pessoa
                </span>
                <Link
                  href="/painel/configurar"
                  className="font-semibold text-[#167D8D] hover:underline"
                >
                  Editar →
                </Link>
              </div>
              <p className="text-[15px] font-bold text-[#071B2B]">
                {data.queue.avgMinutesPerPerson} minutos
              </p>

              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-[#071B2B]">
                  ● Aceitar novas entradas
                </span>
                <span className="font-semibold text-[rgba(7,27,43,0.68)]">
                  {isPaused ? "Pausado" : "Ativo"}
                </span>
              </div>
            </div>

            <Link
              href="/painel/configurar"
              className="inline-flex items-center justify-center h-[48px] px-5 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[15px] font-semibold text-[#071B2B] hover:bg-[#B9E4E8] transition-colors mt-1"
            >
              Configurar fila
            </Link>
          </Card>
        </aside>
      </section>
    </div>
  );
}
