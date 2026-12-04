"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { History, Plus, RefreshCw, Settings2, Users } from "lucide-react";
import { Badge, LiveDot, QueueAvatarRow } from "@/components/ui/Primitives";
import { ConnectionBanner } from "@/components/ui/ConnectionBanner";
import { CountUp } from "@/components/motion/CountUp";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { AnimatedList, AnimatedListItem } from "@/components/motion/AnimatedList";
import { Dialog } from "@/components/material/Dialog";
import { Drawer } from "@/components/material/Drawer";
import { Switch } from "@/components/material/Switch";
import { useToast } from "@/components/material/ToastProvider";
import { WalkInForm } from "@/components/painel/WalkInForm";
import { QueueSettingsForm } from "@/components/painel/QueueSettingsForm";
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
  recentEvents?: {
    id: number;
    type: string;
    note: string | null;
    code: string;
    guestName: string;
    actorName: string;
    createdAt: string;
  }[];
}

const EVENT_LABELS: Record<string, string> = {
  JOINED: "Entrou na fila",
  CALLED: "Chamado para atendimento",
  STARTED: "Atendimento iniciado",
  FINISHED: "Atendimento encerrado",
  NO_SHOW: "Ausência registrada",
  CANCELLED: "Saiu da fila",
  ON_THE_WAY: "Sinalizou a caminho",
  ADDED_WALK_IN: "Adicionado presencialmente",
};

export function StaffDashboardClient({
  initialData,
}: {
  initialData: DashboardDTO;
}) {
  const { toast } = useToast();
  const [data, setData] = useState<DashboardDTO>(initialData);
  const [fetchError, setFetchError] = useState(false);
  const [activeTab, setActiveTab] = useState<"waiting" | "active" | "events">(
    "waiting"
  );
  const [confirmCallTicketId, setConfirmCallTicketId] = useState<number | null>(
    null
  );
  const [confirmNoShowId, setConfirmNoShowId] = useState<number | null>(null);
  const [walkInDrawerOpen, setWalkInDrawerOpen] = useState(false);
  const [settingsDrawerOpen, setSettingsDrawerOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const mutationVersionRef = useRef(0);

  const slug = data.establishment.slug;

  const refresh = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);
      const startVersion = mutationVersionRef.current;
      try {
        const res = await fetch(`/api/painel/${slug}`, { cache: "no-store" });
        if (!res.ok) throw new Error("poll failed");
        const json = (await res.json()) as DashboardDTO;
        if (mutationVersionRef.current !== startVersion) return;
        setData(json);
        setFetchError(false);
      } catch {
        if (mutationVersionRef.current === startVersion) {
          setFetchError(true);
        }
      } finally {
        if (manual) setRefreshing(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    const id = window.setInterval(() => refresh(false), 4000);
    return () => window.clearInterval(id);
  }, [refresh]);

  async function runTicketAction(
    ticketId: number,
    action: "call" | "start" | "finish" | "no-show",
    successTitle: string,
    successDesc: string
  ) {
    mutationVersionRef.current += 1;
    setBusy(true);
    try {
      const res = await fetch(`/api/painel/${slug}/tickets/${ticketId}/${action}`, {
        method: "POST",
      });
      if (res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          dashboard?: DashboardDTO;
        } | null;
        if (payload?.dashboard) {
          setData(payload.dashboard);
          setFetchError(false);
        } else {
          await refresh(false);
        }
        toast({
          title: successTitle,
          description: successDesc,
          variant: "success",
        });
        setConfirmCallTicketId(null);
        setConfirmNoShowId(null);
      } else {
        const err = await res.json().catch(() => ({}));
        toast({
          title: "Não foi possível concluir a ação",
          description: err.error ?? "Tente novamente.",
          variant: "warning",
        });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleQueueStatus(openQueue: boolean) {
    const nextStatus: QueueStatus = openQueue ? "OPEN" : "PAUSED";
    mutationVersionRef.current += 1;
    setBusy(true);
    try {
      const res = await fetch(`/api/painel/${slug}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avgMinutesPerPerson: data.queue.avgMinutesPerPerson,
          maxSize: data.queue.maxSize,
          status: nextStatus,
        }),
      });
      if (res.ok) {
        toast({
          title: openQueue ? "Fila aberta!" : "Novas entradas pausadas",
          description: openQueue
            ? "Novos clientes já podem entrar pelo site."
            : "Quem já está aguardando continua na fila normalmente.",
          variant: "info",
        });
        await refresh(false);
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

  const recentEvents = data.recentEvents ?? [];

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

        <div className="flex flex-wrap items-center gap-[12px]">
          <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#071B2B] bg-[#FFFFFF] px-3.5 py-2 rounded-[14px] border border-[rgba(7,27,43,0.10)]">
            <LiveDot />
            {isPaused ? "Fila pausada" : "Fila aberta"}
          </span>

          <button
            type="button"
            onClick={() => refresh(true)}
            title="Atualizar fila"
            className="size-[48px] rounded-[14px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.14)] text-[#167D8D] inline-flex items-center justify-center hover:bg-[#E5F4F6]"
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>

          <MagneticButton
            variant="secondary"
            onClick={() => setWalkInDrawerOpen(true)}
            className="h-[48px] px-5"
          >
            <Plus className="size-4" />
            Adicionar pessoa
          </MagneticButton>
        </div>
      </section>

      {/* Atendimento em andamento / chamado */}
      {activeCall && (
        <SpotlightCard
          tone="panel"
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <Badge variant="dark">
              {activeCall.status === "IN_SERVICE"
                ? "ATENDIMENTO INICIADO"
                : "ATENDIMENTO EM ANDAMENTO (CHAMADO)"}
            </Badge>
            <h2 className="text-[24px] font-bold text-[#071B2B] mt-2 tabular-nums">
              {activeCall.guestName} · {activeCall.code}
            </h2>
            <p className="text-[14px] text-[rgba(7,27,43,0.76)]">
              {activeCall.serviceName}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {activeCall.status === "CALLED" && (
              <>
                <MagneticButton
                  disabled={busy}
                  onClick={() =>
                    runTicketAction(
                      activeCall.id,
                      "start",
                      "Atendimento iniciado",
                      `${activeCall.guestName} entrou em atendimento.`
                    )
                  }
                  className="h-[46px] px-5 text-[14px]"
                >
                  Iniciar atendimento →
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  disabled={busy}
                  onClick={() => setConfirmNoShowId(activeCall.id)}
                  className="h-[46px] px-5 text-[14px]"
                >
                  Marcar ausência
                </MagneticButton>
              </>
            )}

            {activeCall.status === "IN_SERVICE" && (
              <MagneticButton
                disabled={busy}
                variant="ice"
                onClick={() =>
                  runTicketAction(
                    activeCall.id,
                    "finish",
                    "Atendimento encerrado",
                    "A fila foi atualizada e está pronta para a próxima chamada."
                  )
                }
                className="h-[46px] px-5 text-[14px]"
              >
                Encerrar atendimento ✓
              </MagneticButton>
            )}
          </div>
        </SpotlightCard>
      )}

      {/* Métricas do negócio */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SpotlightCard tone="white" interactive={false} className="p-[20px] flex flex-col gap-3">
          <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
            NA FILA AGORA
          </p>
          <div className="flex items-center gap-3">
            <CountUp
              value={data.queue.waitingCount}
              padStart={2}
              className="text-[36px] font-bold text-[#071B2B] leading-none"
            />
            <Badge>
              {data.queue.waitingCount === 1 ? "pessoa" : "pessoas"}
            </Badge>
          </div>
          <QueueAvatarRow
            count={data.queue.waitingCount}
            maxShow={4}
            numbered={false}
            size="md"
          />
        </SpotlightCard>

        <SpotlightCard tone="white" interactive={false} className="p-[20px] flex flex-col gap-3">
          <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
            ESPERA MÉDIA
          </p>
          <div className="flex items-center gap-3">
            <CountUp
              value={data.queue.effectiveAvgMinutes}
              suffix=" min"
              className="text-[30px] font-bold text-[#167D8D] leading-none"
            />
            <Badge>{data.queue.trend}</Badge>
          </div>
          <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
            Nos últimos 30 minutos
          </p>
        </SpotlightCard>

        <SpotlightCard tone="panel" className="p-[20px] flex flex-col justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
              PRÓXIMA AÇÃO
            </p>
            <h2 className="text-[22px] font-bold text-[#071B2B] mt-1">
              {nextPerson ? "Pronto para atender?" : "Fila livre"}
            </h2>
            <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
              {nextPerson
                ? `${nextPerson.guestName.split(" ")[0]} é a próxima pessoa aguardando.`
                : "Assim que alguém entrar na fila, aparecerá abaixo."}
            </p>
          </div>
          {nextPerson && !activeCall && (
            <MagneticButton
              onClick={() => setConfirmCallTicketId(nextPerson.id)}
              className="h-[42px] px-4 text-[13px] w-fit"
            >
              Chamar {nextPerson.guestName.split(" ")[0]} →
            </MagneticButton>
          )}
        </SpotlightCard>
      </section>

      {/* Abas deslizantes + Lista + Painel lateral */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-[22px] items-start">
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Tabs estilo Vercel / 21st.dev */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-[16px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] shadow-sm">
              {[
                {
                  id: "waiting" as const,
                  label: `Aguardando (${data.waitingList.length})`,
                  icon: Users,
                },
                {
                  id: "active" as const,
                  label: `Em atendimento (${data.activeTickets.length})`,
                  icon: LiveDot,
                },
                {
                  id: "events" as const,
                  label: "Atividade recente",
                  icon: History,
                },
              ].map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative h-[36px] px-3.5 rounded-[12px] text-[13px] font-semibold inline-flex items-center gap-2 transition-colors ${
                      selected
                        ? "text-[#FFFFFF]"
                        : "text-[rgba(7,27,43,0.68)] hover:text-[#071B2B]"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="staff-tab"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-[12px] bg-[#071B2B] z-0"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aba: Aguardando */}
          {activeTab === "waiting" && (
            <>
              {data.waitingList.length === 0 ? (
                <SpotlightCard tone="white" className="flex flex-col gap-3">
                  <h3 className="text-[22px] font-bold text-[#071B2B]">
                    Ninguém aguardando
                  </h3>
                  <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                    Assim que alguém entrar na fila, a pessoa aparecerá no painel.
                  </p>
                  <MagneticButton
                    onClick={() => setWalkInDrawerOpen(true)}
                    className="h-[44px] px-5 w-fit mt-1"
                  >
                    ＋ Adicionar pessoa
                  </MagneticButton>
                </SpotlightCard>
              ) : (
                <AnimatedList className="flex flex-col gap-3">
                  {data.waitingList.map((person, index) => {
                    const isNext = index === 0;
                    return (
                      <AnimatedListItem
                        key={person.id}
                        itemKey={person.id}
                        index={index}
                      >
                        <div
                          className={`rounded-[22px] p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card hover:-translate-y-[2px] hover:shadow-card-hover transition-all duration-200 ${
                            isNext
                              ? "bg-[#DDF1F4] border-[#167D8D]"
                              : "bg-[#FFFFFF] border-[rgba(7,27,43,0.10)]"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <Badge variant={isNext ? "dark" : "ice"}>
                              <span className="tabular-nums">
                                {String(person.position).padStart(2, "0")}
                              </span>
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

                          <div className="flex flex-wrap items-center gap-3 sm:gap-4 justify-between sm:justify-end">
                            <span className="text-[13px] text-[rgba(7,27,43,0.68)] tabular-nums">
                              Chegou há {person.waitedMinutes} min
                            </span>
                            <Badge>{isNext ? "PRÓXIMA" : "AGUARDANDO"}</Badge>
                            <MagneticButton
                              variant={isNext ? "primary" : "secondary"}
                              onClick={() => setConfirmCallTicketId(person.id)}
                              className="h-[44px] px-5 text-[14px]"
                            >
                              Chamar →
                            </MagneticButton>
                          </div>
                        </div>
                      </AnimatedListItem>
                    );
                  })}
                </AnimatedList>
              )}
            </>
          )}

          {/* Aba: Em atendimento */}
          {activeTab === "active" && (
            <div className="flex flex-col gap-3">
              {data.activeTickets.length === 0 ? (
                <SpotlightCard tone="white">
                  <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
                    Nenhuma chamada ativa no momento. Chame a próxima pessoa na aba Aguardando.
                  </p>
                </SpotlightCard>
              ) : (
                data.activeTickets.map((t) => (
                  <SpotlightCard
                    key={t.id}
                    tone="panel"
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5"
                  >
                    <div>
                      <Badge variant="dark">{t.code}</Badge>
                      <p className="text-[18px] font-bold text-[#071B2B] mt-2">
                        {t.guestName}
                      </p>
                      <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
                        {t.serviceName} ·{" "}
                        {t.status === "IN_SERVICE"
                          ? "Em atendimento"
                          : "Chamado para recepção"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {t.status === "CALLED" && (
                        <>
                          <MagneticButton
                            disabled={busy}
                            onClick={() =>
                              runTicketAction(
                                t.id,
                                "start",
                                "Atendimento iniciado",
                                `${t.guestName} iniciou atendimento.`
                              )
                            }
                            className="h-[42px] px-4 text-[13px]"
                          >
                            Iniciar atendimento →
                          </MagneticButton>
                          <MagneticButton
                            variant="secondary"
                            disabled={busy}
                            onClick={() => setConfirmNoShowId(t.id)}
                            className="h-[42px] px-4 text-[13px]"
                          >
                            Ausência
                          </MagneticButton>
                        </>
                      )}
                      {t.status === "IN_SERVICE" && (
                        <MagneticButton
                          variant="ice"
                          disabled={busy}
                          onClick={() =>
                            runTicketAction(
                              t.id,
                              "finish",
                              "Atendimento encerrado",
                              `${t.guestName} concluído.`
                            )
                          }
                          className="h-[42px] px-4 text-[13px]"
                        >
                          Concluir ✓
                        </MagneticButton>
                      )}
                    </div>
                  </SpotlightCard>
                ))
              )}
            </div>
          )}

          {/* Aba: Atividade recente (queue_events) */}
          {activeTab === "events" && (
            <div className="flex flex-col gap-2.5">
              {recentEvents.length === 0 ? (
                <SpotlightCard tone="white">
                  <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
                    Nenhum evento registrado ainda.
                  </p>
                </SpotlightCard>
              ) : (
                recentEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] px-4 py-3 flex items-center justify-between gap-4 hover:-translate-y-[2px] hover:shadow-card transition-all duration-200"
                  >
                    <div>
                      <p className="text-[14px] font-bold text-[#071B2B]">
                        {ev.code} · {ev.guestName} —{" "}
                        <span className="text-[#167D8D]">
                          {EVENT_LABELS[ev.type] ?? ev.type}
                        </span>
                      </p>
                      <p className="text-[12px] text-[rgba(7,27,43,0.65)]">
                        {ev.note ?? "Registro automático"} · Por {ev.actorName}
                      </p>
                    </div>
                    <span className="text-[12px] text-[rgba(7,27,43,0.55)] tabular-nums shrink-0">
                      {(() => {
                        const date = new Date(ev.createdAt);
                        if (Number.isNaN(date.getTime())) return "";
                        const br = new Date(date.getTime() - 3 * 60 * 60 * 1000);
                        return `${String(br.getUTCHours()).padStart(2, "0")}:${String(
                          br.getUTCMinutes()
                        ).padStart(2, "0")}`;
                      })()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Painel lateral SEU ESPAÇO */}
        <aside className="lg:col-span-4">
          <SpotlightCard tone="white" className="flex flex-col gap-4">
            <Badge className="w-fit">SEU ESPAÇO</Badge>
            <h3 className="text-[24px] font-bold text-[#071B2B] leading-tight">
              Fila mais clara para todo mundo.
            </h3>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              As pessoas acompanham a fila e sua equipe chama a próxima.
            </p>

            <div className="pt-3 border-t border-[rgba(7,27,43,0.10)] flex flex-col gap-4 text-[14px]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-[#071B2B]">
                    ● Tempo médio por pessoa
                  </p>
                  <p className="text-[16px] font-bold text-[#167D8D] mt-0.5 tabular-nums">
                    {data.queue.avgMinutesPerPerson} minutos
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsDrawerOpen(true)}
                  className="font-semibold text-[#167D8D] hover:underline"
                >
                  Editar →
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[rgba(7,27,43,0.08)]">
                <div>
                  <p className="font-semibold text-[#071B2B]">
                    Aceitar novas entradas
                  </p>
                  <p className="text-[12px] text-[rgba(7,27,43,0.65)]">
                    {isPaused ? "Fila pausada" : "Fila aberta"}
                  </p>
                </div>
                <Switch
                  checked={!isPaused}
                  disabled={busy}
                  onChange={handleToggleQueueStatus}
                  label="Alternar aceitação de novas entradas"
                />
              </div>
            </div>

            <MagneticButton
              variant="secondary"
              onClick={() => setSettingsDrawerOpen(true)}
              className="h-[48px] w-full mt-1"
            >
              <Settings2 className="size-4" />
              Configurar fila
            </MagneticButton>
          </SpotlightCard>
        </aside>
      </section>

      {/* Dialog: Chamar próxima pessoa? */}
      <Dialog
        open={Boolean(confirmingCallTicket)}
        onClose={() => setConfirmCallTicketId(null)}
        badge="CHAMAR PESSOA"
        title="Chamar a próxima pessoa?"
        description="Confirme o nome antes de enviar o aviso de chamada."
        footer={
          confirmingCallTicket && (
            <>
              <MagneticButton
                variant="secondary"
                onClick={() => setConfirmCallTicketId(null)}
                className="h-[44px] px-5"
              >
                Cancelar
              </MagneticButton>
              <MagneticButton
                disabled={busy}
                onClick={() =>
                  runTicketAction(
                    confirmingCallTicket.id,
                    "call",
                    `${confirmingCallTicket.guestName} chamada!`,
                    `Aviso enviado para o código ${confirmingCallTicket.code}.`
                  )
                }
                className="h-[44px] px-5"
              >
                Confirmar chamada →
              </MagneticButton>
            </>
          )
        }
      >
        {confirmingCallTicket && (
          <div className="rounded-[16px] bg-[#E5F4F6] border border-[#167D8D]/40 p-4">
            <p className="text-[18px] font-bold text-[#071B2B]">
              {confirmingCallTicket.guestName} ({confirmingCallTicket.code})
            </p>
            <p className="text-[14px] text-[rgba(7,27,43,0.72)] mt-1">
              {confirmingCallTicket.serviceName} · Na fila há{" "}
              {confirmingCallTicket.waitedMinutes} min
            </p>
          </div>
        )}
      </Dialog>

      {/* Dialog: Confirmar ausência? */}
      <Dialog
        open={Boolean(confirmingNoShowTicket)}
        onClose={() => setConfirmNoShowId(null)}
        badge="AUSÊNCIA"
        title="Confirmar ausência?"
        description="A pessoa será retirada da chamada atual para você poder seguir com a fila."
        footer={
          confirmingNoShowTicket && (
            <>
              <MagneticButton
                variant="secondary"
                onClick={() => setConfirmNoShowId(null)}
                className="h-[44px] px-5"
              >
                Voltar ao atendimento
              </MagneticButton>
              <MagneticButton
                disabled={busy}
                onClick={() =>
                  runTicketAction(
                    confirmingNoShowTicket.id,
                    "no-show",
                    "Ausência registrada",
                    `${confirmingNoShowTicket.guestName} removida da chamada atual.`
                  )
                }
                className="h-[44px] px-5"
              >
                Confirmar ausência
              </MagneticButton>
            </>
          )
        }
      >
        {confirmingNoShowTicket && (
          <div className="rounded-[16px] bg-[#F2F4F5] border border-[rgba(7,27,43,0.12)] p-4">
            <p className="text-[17px] font-bold text-[#071B2B]">
              {confirmingNoShowTicket.guestName} ({confirmingNoShowTicket.code})
            </p>
            <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-1">
              {confirmingNoShowTicket.serviceName}
            </p>
          </div>
        )}
      </Dialog>

      {/* Drawer: Adicionar pessoa presencial */}
      <Drawer
        open={walkInDrawerOpen}
        onClose={() => {
          setWalkInDrawerOpen(false);
          refresh(false);
        }}
        title="Adicionar pessoa à fila"
        subtitle="Entrada presencial para quem chegou sem usar o celular."
      >
        <WalkInForm
          slug={slug}
          services={data.services}
          embedded
          onSuccess={() => refresh(false)}
          onClose={() => {
            setWalkInDrawerOpen(false);
            refresh(false);
          }}
        />
      </Drawer>

      {/* Drawer: Configurar fila */}
      <Drawer
        open={settingsDrawerOpen}
        onClose={() => {
          setSettingsDrawerOpen(false);
          refresh(false);
        }}
        title="Configurar fila"
        subtitle="Ajuste tempo médio, limite e disponibilidade."
      >
        <QueueSettingsForm
          slug={slug}
          initialAvgMinutes={data.queue.avgMinutesPerPerson}
          initialMaxSize={data.queue.maxSize}
          initialStatus={data.queue.status}
          embedded
          onSuccess={() => refresh(false)}
          onClose={() => {
            setSettingsDrawerOpen(false);
            refresh(false);
          }}
        />
      </Drawer>
    </div>
  );
}
