import type { QueueStatus, TicketStatus } from "@/lib/validators";

export const ACTIVE_TICKET_STATUSES: readonly TicketStatus[] = [
  "WAITING",
  "CALLED",
  "IN_SERVICE",
];

export function formatTicketCode(prefix: string, seq: number): string {
  const normalizedPrefix = prefix.trim().toUpperCase();
  const padded = String(seq).padStart(3, "0");
  return `${normalizedPrefix}-${padded}`;
}

export interface WaitingTicketLike {
  id: number;
  status: string;
  joinedAt: Date;
}

/**
 * Calcula quantas pessoas aguardam à frente de `targetTicketId` na mesma fila (FIFO por joinedAt, desempate por id).
 */
export function calculatePeopleAhead(
  tickets: WaitingTicketLike[],
  targetTicketId: number
): number {
  const target = tickets.find((t) => t.id === targetTicketId);
  if (!target || target.status !== "WAITING") return 0;

  return tickets.filter(
    (t) =>
      t.id !== target.id &&
      t.status === "WAITING" &&
      (t.joinedAt.getTime() < target.joinedAt.getTime() ||
        (t.joinedAt.getTime() === target.joinedAt.getTime() && t.id < target.id))
  ).length;
}

export interface CompletedServiceSample {
  startedAt: Date | null;
  finishedAt: Date | null;
}

/**
 * Calcula a média móvel de atendimento (em minutos) com base nos tickets concluídos nos últimos 30 minutos.
 * Faz fallback para `fallbackAvgMinutes` caso não haja amostras suficientes.
 */
export function calculateEffectiveAvgMinutes(
  recentDone: CompletedServiceSample[],
  fallbackAvgMinutes: number,
  now = new Date()
): { minutes: number; trend: "estável" | "rápido" | "lento"; fromSamples: boolean } {
  const thirtyMinsAgo = now.getTime() - 30 * 60_000;
  const durations = recentDone
    .filter(
      (t) =>
        t.startedAt &&
        t.finishedAt &&
        t.finishedAt.getTime() >= thirtyMinsAgo &&
        t.finishedAt.getTime() > t.startedAt.getTime()
    )
    .map((t) => (t.finishedAt!.getTime() - t.startedAt!.getTime()) / 60_000);

  if (durations.length === 0) {
    return {
      minutes: Math.max(1, Math.round(fallbackAvgMinutes)),
      trend: "estável",
      fromSamples: false,
    };
  }

  const avg = durations.reduce((acc, d) => acc + d, 0) / durations.length;
  const rounded = Math.max(1, Math.round(avg));
  let trend: "estável" | "rápido" | "lento" = "estável";
  if (rounded <= fallbackAvgMinutes - 3) trend = "rápido";
  else if (rounded >= fallbackAvgMinutes + 3) trend = "lento";

  return { minutes: rounded, trend, fromSamples: true };
}

/**
 * Estima o tempo de espera em minutos com base nas pessoas à frente e ritmo atual.
 * Se a fila já tiver `peopleAhead === 0` e ainda estiver WAITING, retorna pelo menos 2 min ou `avgMinutes`.
 */
export function estimateWaitMinutes(
  peopleAhead: number,
  avgMinutesPerPerson: number
): number {
  if (peopleAhead <= 0) return Math.max(1, Math.min(4, avgMinutesPerPerson));
  return Math.max(1, Math.round(peopleAhead * avgMinutesPerPerson));
}

export function canJoinQueue(params: {
  isOpen: boolean;
  queueStatus: QueueStatus | string;
  waitingCount: number;
  maxSize: number;
}): { ok: true } | { ok: false; reason: string } {
  if (!params.isOpen || params.queueStatus !== "OPEN") {
    return {
      ok: false,
      reason: "Este estabelecimento fechou a fila no momento.",
    };
  }
  if (params.waitingCount >= params.maxSize) {
    return {
      ok: false,
      reason: "A fila atingiu o limite máximo de pessoas aguardando.",
    };
  }
  return { ok: true };
}

const ALLOWED_TRANSITIONS: Record<TicketStatus, readonly TicketStatus[]> = {
  WAITING: ["CALLED", "CANCELLED"],
  CALLED: ["IN_SERVICE", "NO_SHOW", "CANCELLED"],
  IN_SERVICE: ["DONE"],
  DONE: [],
  NO_SHOW: [],
  CANCELLED: [],
};

export function canTransitionTicket(
  from: TicketStatus,
  to: TicketStatus
): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isShareLinkActive(params: {
  revokedAt: Date | null;
  ticketStatus: TicketStatus | string;
}): boolean {
  if (params.revokedAt) return false;
  return params.ticketStatus === "WAITING" || params.ticketStatus === "CALLED";
}

export function calculateAverageRating(params: {
  currentRating: number;
  currentCount: number;
  newStars: number;
}): { rating: number; reviewCount: number } {
  const safeCount = Math.max(0, params.currentCount);
  const nextCount = safeCount + 1;
  const total = params.currentRating * safeCount + params.newStars;
  return {
    rating: Math.round((total / nextCount) * 10) / 10,
    reviewCount: nextCount,
  };
}
