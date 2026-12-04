import { prisma, withDbRead, withDbWrite } from "@/lib/db";
import { generateShareCode } from "@/lib/auth/crypto";
import {
  ACTIVE_TICKET_STATUSES,
  calculateAverageRating,
  calculateEffectiveAvgMinutes,
  calculatePeopleAhead,
  canJoinQueue,
  canTransitionTicket,
  estimateWaitMinutes,
  formatTicketCode,
  isShareLinkActive,
} from "@/lib/queue/rules";
import type { QueueStatus, TicketStatus } from "@/lib/validators";

export async function listCategories() {
  return withDbRead(() =>
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    })
  );
}

export async function listCities(): Promise<string[]> {
  return withDbRead(async () => {
    const rows = await prisma.establishment.findMany({
      select: { city: true },
      distinct: ["city"],
      orderBy: { city: "asc" },
    });
    return rows.map((r) => r.city);
  });
}

export async function searchEstablishments(params: {
  q?: string;
  city?: string;
  category?: string;
}) {
  return withDbRead(async () => {
    const q = params.q?.trim().toLowerCase() ?? "";
    const city = params.city?.trim() ?? "";
    const category = params.category?.trim() ?? "";

    const items = await prisma.establishment.findMany({
      where: {
        ...(city && city !== "Todas" ? { city } : {}),
        ...(category && category !== "todas"
          ? { category: { slug: category } }
          : {}),
      },
      include: {
        category: true,
        services: {
          where: { active: true },
          orderBy: { sortOrder: "asc" },
        },
        queue: {
          include: {
            tickets: {
              where: {
                OR: [
                  { status: "WAITING" },
                  {
                    status: "DONE",
                    finishedAt: { gte: new Date(Date.now() - 30 * 60_000) },
                  },
                ],
              },
              orderBy: { joinedAt: "asc" },
            },
          },
        },
      },
    });

    const filtered = q
      ? items.filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.specialty.toLowerCase().includes(q) ||
            e.neighborhood.toLowerCase().includes(q) ||
            e.services.some((s) => s.name.toLowerCase().includes(q))
        )
      : items;

    return filtered
      .map((e) => {
        const queue = e.queue;
        const waitingTickets =
          queue?.tickets.filter((t) => t.status === "WAITING") ?? [];
        const doneTickets = queue?.tickets.filter((t) => t.status === "DONE") ?? [];
        const avg = calculateEffectiveAvgMinutes(
          doneTickets,
          queue?.avgMinutesPerPerson ?? 12
        );
        const waitingCount = waitingTickets.length;
        const estimatedWait =
          waitingCount === 0
            ? 0
            : estimateWaitMinutes(waitingCount, avg.minutes);

        return {
          id: e.id,
          name: e.name,
          slug: e.slug,
          tagline: e.tagline,
          specialty: e.specialty,
          address: e.address,
          neighborhood: e.neighborhood,
          city: e.city,
          distanceLabel: e.distanceLabel,
          rating: e.rating,
          reviewCount: e.reviewCount,
          isOpen: e.isOpen,
          category: e.category,
          queueStatus: (queue?.status ?? "PAUSED") as QueueStatus,
          waitingCount,
          estimatedWait,
          avgMinutes: avg.minutes,
          services: e.services,
        };
      })
      .sort((a, b) => {
        if (a.queueStatus === "OPEN" && b.queueStatus !== "OPEN") return -1;
        if (a.queueStatus !== "OPEN" && b.queueStatus === "OPEN") return 1;
        return a.estimatedWait - b.estimatedWait;
      });
  });
}

export async function getEstablishmentBySlug(slug: string) {
  return withDbRead(
    async () => {
      const e = await prisma.establishment.findUnique({
        where: { slug },
        include: {
          category: true,
          services: {
            where: { active: true },
            orderBy: { sortOrder: "asc" },
          },
          queue: {
            include: {
              tickets: {
                where: {
                  OR: [
                    { status: { in: ["WAITING", "CALLED", "IN_SERVICE"] } },
                    {
                      status: "DONE",
                      finishedAt: { gte: new Date(Date.now() - 30 * 60_000) },
                    },
                  ],
                },
                orderBy: { joinedAt: "asc" },
              },
            },
          },
        },
      });

      if (!e || !e.queue) return null;

      const waitingTickets = e.queue.tickets.filter((t) => t.status === "WAITING");
      const doneTickets = e.queue.tickets.filter((t) => t.status === "DONE");
      const avg = calculateEffectiveAvgMinutes(
        doneTickets,
        e.queue.avgMinutesPerPerson
      );
      const waitingCount = waitingTickets.length;

      return {
        id: e.id,
        name: e.name,
        slug: e.slug,
        tagline: e.tagline,
        specialty: e.specialty,
        address: e.address,
        neighborhood: e.neighborhood,
        city: e.city,
        distanceLabel: e.distanceLabel,
        rating: e.rating,
        reviewCount: e.reviewCount,
        codePrefix: e.codePrefix,
        isOpen: e.isOpen,
        category: e.category,
        queue: {
          id: e.queue.id,
          status: e.queue.status as QueueStatus,
          maxSize: e.queue.maxSize,
          avgMinutesPerPerson: e.queue.avgMinutesPerPerson,
          effectiveAvgMinutes: avg.minutes,
          trend: avg.trend,
          waitingCount,
          estimatedWait:
            waitingCount === 0
              ? 0
              : estimateWaitMinutes(waitingCount, avg.minutes),
        },
        services: e.services,
      };
    },
    { forceFresh: true }
  );
}

export async function joinQueue(params: {
  establishmentSlug: string;
  serviceId: number;
  guestName: string;
  userId: number | null;
}) {
  return withDbWrite(() =>
    prisma.$transaction(async (tx) => {
      const establishment = await tx.establishment.findUnique({
        where: { slug: params.establishmentSlug },
        include: {
          queue: true,
          services: { where: { id: params.serviceId, active: true } },
        },
      });

      if (!establishment || !establishment.queue) {
        return { ok: false as const, code: "NOT_FOUND", error: "Estabelecimento não encontrado." };
      }

      const service = establishment.services[0];
      if (!service) {
        return { ok: false as const, code: "SERVICE_NOT_FOUND", error: "Atendimento não encontrado." };
      }

      const waitingCount = await tx.ticket.count({
        where: { queueId: establishment.queue.id, status: "WAITING" },
      });

      const availability = canJoinQueue({
        isOpen: establishment.isOpen,
        queueStatus: establishment.queue.status,
        waitingCount,
        maxSize: establishment.queue.maxSize,
      });

      if (!availability.ok) {
        return { ok: false as const, code: "UNAVAILABLE", error: availability.reason };
      }

      if (params.userId) {
        const existing = await tx.ticket.findFirst({
          where: {
            queueId: establishment.queue.id,
            userId: params.userId,
            status: { in: [...ACTIVE_TICKET_STATUSES] },
          },
        });
        if (existing) {
          return { ok: true as const, ticket: existing, alreadyActive: true };
        }
      }

      const updatedQueue = await tx.queue.update({
        where: { id: establishment.queue.id },
        data: { ticketSeq: { increment: 1 } },
      });

      const ticketCode = formatTicketCode(
        establishment.codePrefix,
        updatedQueue.ticketSeq
      );

      const ticket = await tx.ticket.create({
        data: {
          code: ticketCode,
          queueId: establishment.queue.id,
          serviceId: service.id,
          userId: params.userId,
          guestName: params.guestName.trim(),
          status: "WAITING",
        },
      });

      await tx.queueEvent.create({
        data: {
          ticketId: ticket.id,
          actorId: params.userId,
          type: "JOINED",
          note: `${ticket.guestName} entrou na fila (${service.name})`,
        },
      });

      return { ok: true as const, ticket, alreadyActive: false };
    })
  );
}

async function getTicketLiveDetailsInternal(ticketId: number) {
  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
      service: true,
      shareLinks: {
        where: { revokedAt: null },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      queue: {
        include: {
          establishment: true,
          tickets: {
            where: {
              OR: [
                { status: { in: ["WAITING", "CALLED", "IN_SERVICE"] } },
                {
                  status: "DONE",
                  finishedAt: { gte: new Date(Date.now() - 30 * 60_000) },
                },
              ],
            },
            orderBy: { joinedAt: "asc" },
          },
        },
      },
    },
  });

  if (!ticket) return null;

  const queue = ticket.queue;
  const waitingTickets = queue.tickets.filter((t) => t.status === "WAITING");
  const doneTickets = queue.tickets.filter((t) => t.status === "DONE");
  const avg = calculateEffectiveAvgMinutes(
    doneTickets,
    queue.avgMinutesPerPerson
  );
  const peopleAhead = calculatePeopleAhead(waitingTickets, ticket.id);
  const estimatedWait =
    ticket.status === "WAITING"
      ? estimateWaitMinutes(peopleAhead, avg.minutes)
      : 0;

  return {
    id: ticket.id,
    code: ticket.code,
    guestName: ticket.guestName,
    status: ticket.status as TicketStatus,
    onTheWay: ticket.onTheWay,
    notifyEnabled: ticket.notifyEnabled,
    joinedAt: ticket.joinedAt.toISOString(),
    calledAt: ticket.calledAt?.toISOString() ?? null,
    startedAt: ticket.startedAt?.toISOString() ?? null,
    finishedAt: ticket.finishedAt?.toISOString() ?? null,
    peopleAhead,
    estimatedWait,
    isReturn: ticket.service.isReturn,
    service: {
      id: ticket.service.id,
      name: ticket.service.name,
      description: ticket.service.description,
    },
    establishment: {
      id: queue.establishment.id,
      name: queue.establishment.name,
      slug: queue.establishment.slug,
      address: queue.establishment.address,
      neighborhood: queue.establishment.neighborhood,
      city: queue.establishment.city,
    },
    shareToken: ticket.shareLinks[0]?.token ?? null,
    updatedAt: new Date().toISOString(),
  };
}

export async function getTicketLiveDetails(ticketId: number) {
  return withDbRead(() => getTicketLiveDetailsInternal(ticketId), {
    forceFresh: true,
  });
}

export async function findLatestTicketForViewer(params: {
  userId: number | null;
  guestTicketId: number | null;
}) {
  return withDbRead(
    async () => {
      if (params.userId) {
        const active = await prisma.ticket.findFirst({
          where: {
            userId: params.userId,
            status: { in: [...ACTIVE_TICKET_STATUSES] },
          },
          orderBy: { joinedAt: "desc" },
        });
        if (active) return getTicketLiveDetailsInternal(active.id);

        const recent = await prisma.ticket.findFirst({
          where: { userId: params.userId },
          orderBy: { joinedAt: "desc" },
        });
        if (recent) return getTicketLiveDetailsInternal(recent.id);
      }

      if (params.guestTicketId) {
        return getTicketLiveDetailsInternal(params.guestTicketId);
      }

      return null;
    },
    { forceFresh: true }
  );
}

export async function leaveTicket(ticketId: number, actorId: number | null) {
  return withDbWrite(() =>
    prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findUnique({ where: { id: ticketId } });
      if (!ticket) return { ok: false as const, error: "Senha não encontrada." };

      if (!canTransitionTicket(ticket.status as TicketStatus, "CANCELLED")) {
        return {
          ok: false as const,
          error: "Não é possível sair desta fila no estado atual.",
        };
      }

      const updated = await tx.ticket.update({
        where: { id: ticket.id },
        data: {
          status: "CANCELLED",
          finishedAt: new Date(),
        },
      });

      await tx.shareLink.updateMany({
        where: { ticketId: ticket.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      await tx.queueEvent.create({
        data: {
          ticketId: ticket.id,
          actorId,
          type: "CANCELLED",
          note: "Pessoa saiu da fila pelo site",
        },
      });

      return { ok: true as const, ticket: updated };
    })
  );
}

export async function setTicketOnTheWay(
  ticketId: number,
  actorId: number | null
) {
  return withDbWrite(async () => {
    const ticket = await prisma.ticket.update({
      where: { id: ticketId },
      data: { onTheWay: true },
    });

    await prisma.queueEvent.create({
      data: {
        ticketId: ticket.id,
        actorId,
        type: "ON_THE_WAY",
        note: "Cliente sinalizou que está a caminho",
      },
    });

    return ticket;
  });
}

export async function setTicketNotify(ticketId: number, enabled: boolean) {
  return withDbWrite(() =>
    prisma.ticket.update({
      where: { id: ticketId },
      data: { notifyEnabled: enabled },
    })
  );
}

export async function createOrGetShareLink(ticketId: number) {
  return withDbWrite(async () => {
    const existing = await prisma.shareLink.findFirst({
      where: { ticketId, revokedAt: null },
      orderBy: { createdAt: "desc" },
    });

    if (existing) return existing;

    return prisma.shareLink.create({
      data: {
        ticketId,
        token: generateShareCode(),
      },
    });
  });
}

export async function revokeShareLink(ticketId: number) {
  return withDbWrite(async () => {
    await prisma.shareLink.updateMany({
      where: { ticketId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });
}

export async function getSharedTicketView(token: string) {
  return withDbRead(
    async () => {
      const link = await prisma.shareLink.findUnique({
        where: { token },
      });

      if (!link) return { state: "NOT_FOUND" as const };
      if (link.revokedAt) return { state: "REVOKED" as const };

      const details = await getTicketLiveDetailsInternal(link.ticketId);
      if (!details) return { state: "NOT_FOUND" as const };

      if (!isShareLinkActive({ revokedAt: link.revokedAt, ticketStatus: details.status })) {
        return { state: "ENDED" as const, details };
      }

      return { state: "ACTIVE" as const, details };
    },
    { forceFresh: true }
  );
}

export async function getEstablishmentDashboard(slug: string) {
  return withDbRead(
    async () => {
      const establishment = await prisma.establishment.findUnique({
        where: { slug },
        include: {
          services: {
            where: { active: true },
            orderBy: { sortOrder: "asc" },
          },
          queue: {
            include: {
              tickets: {
                where: {
                  OR: [
                    { status: { in: ["WAITING", "CALLED", "IN_SERVICE"] } },
                    {
                      status: "DONE",
                      finishedAt: { gte: new Date(Date.now() - 30 * 60_000) },
                    },
                  ],
                },
                include: { service: true },
                orderBy: { joinedAt: "asc" },
              },
            },
          },
        },
      });

      if (!establishment || !establishment.queue) return null;

      const queue = establishment.queue;
      const waiting = queue.tickets.filter((t) => t.status === "WAITING");
      const called = queue.tickets.filter((t) => t.status === "CALLED");
      const inService = queue.tickets.filter((t) => t.status === "IN_SERVICE");
      const done = queue.tickets.filter((t) => t.status === "DONE");

      const avg = calculateEffectiveAvgMinutes(done, queue.avgMinutesPerPerson);
      const nowMs = Date.now();

      const recentEvents = await prisma.queueEvent.findMany({
        where: { ticket: { queueId: queue.id } },
        include: {
          ticket: { select: { code: true, guestName: true } },
          actor: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 15,
      });

      return {
        establishment: {
          id: establishment.id,
          name: establishment.name,
          slug: establishment.slug,
          address: establishment.address,
          neighborhood: establishment.neighborhood,
          city: establishment.city,
          codePrefix: establishment.codePrefix,
          isOpen: establishment.isOpen,
        },
        queue: {
          id: queue.id,
          status: queue.status as QueueStatus,
          maxSize: queue.maxSize,
          avgMinutesPerPerson: queue.avgMinutesPerPerson,
          effectiveAvgMinutes: avg.minutes,
          trend: avg.trend,
          waitingCount: waiting.length,
        },
        services: establishment.services,
        activeCall: called[0] ?? inService[0] ?? null,
        nextInLine: waiting[0] ?? null,
        waitingList: waiting.map((t, index) => ({
          id: t.id,
          position: index + 1,
          code: t.code,
          guestName: t.guestName,
          serviceName: t.service.name,
          status: t.status as TicketStatus,
          onTheWay: t.onTheWay,
          waitedMinutes: Math.max(1, Math.round((nowMs - t.joinedAt.getTime()) / 60_000)),
          joinedAt: t.joinedAt.toISOString(),
        })),
        activeTickets: [...called, ...inService].map((t) => ({
          id: t.id,
          code: t.code,
          guestName: t.guestName,
          serviceName: t.service.name,
          status: t.status as TicketStatus,
          onTheWay: t.onTheWay,
          calledAt: t.calledAt?.toISOString() ?? null,
          startedAt: t.startedAt?.toISOString() ?? null,
        })),
        recentEvents: recentEvents.map((ev) => ({
          id: ev.id,
          type: ev.type,
          note: ev.note,
          code: ev.ticket.code,
          guestName: ev.ticket.guestName,
          actorName: ev.actor?.name ?? "Sistema",
          createdAt: ev.createdAt.toISOString(),
        })),
      };
    },
    { forceFresh: true }
  );
}

export async function listEstablishmentReviews(slug: string) {
  return withDbRead(async () => {
    const establishment = await prisma.establishment.findUnique({
      where: { slug },
      select: { id: true, rating: true, reviewCount: true },
    });
    if (!establishment) return null;

    const reviews = await prisma.review.findMany({
      where: { establishmentId: establishment.id },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 12,
    });

    return {
      rating: establishment.rating,
      reviewCount: establishment.reviewCount,
      reviews: reviews.map((r) => ({
        id: r.id,
        authorName: r.user.name,
        stars: r.stars,
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  });
}

export async function createEstablishmentReview(params: {
  slug: string;
  userId: number;
  stars: number;
  comment?: string;
}) {
  return withDbWrite(() =>
    prisma.$transaction(async (tx) => {
      const establishment = await tx.establishment.findUnique({
        where: { slug: params.slug },
        select: { id: true, rating: true, reviewCount: true },
      });
      if (!establishment) {
        return { ok: false as const, error: "Estabelecimento não encontrado." };
      }

      const review = await tx.review.create({
        data: {
          establishmentId: establishment.id,
          userId: params.userId,
          stars: params.stars,
          comment: params.comment?.trim() || null,
        },
        include: { user: { select: { name: true } } },
      });

      const nextAvg = calculateAverageRating({
        currentRating: establishment.rating,
        currentCount: establishment.reviewCount,
        newStars: params.stars,
      });

      await tx.establishment.update({
        where: { id: establishment.id },
        data: {
          rating: nextAvg.rating,
          reviewCount: nextAvg.reviewCount,
        },
      });

      return {
        ok: true as const,
        rating: nextAvg.rating,
        reviewCount: nextAvg.reviewCount,
        review: {
          id: review.id,
          authorName: review.user.name,
          stars: review.stars,
          comment: review.comment,
          createdAt: review.createdAt.toISOString(),
        },
      };
    })
  );
}

export async function transitionTicketByStaff(params: {
  ticketId: number;
  targetStatus: TicketStatus;
  actorId: number;
}) {
  return withDbWrite(() =>
    prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findUnique({
        where: { id: params.ticketId },
      });
      if (!ticket) {
        return { ok: false as const, error: "Atendimento não encontrado." };
      }

      if (!canTransitionTicket(ticket.status as TicketStatus, params.targetStatus)) {
        return {
          ok: false as const,
          error: `Transição inválida de ${ticket.status} para ${params.targetStatus}.`,
        };
      }

      const now = new Date();
      const data: Record<string, unknown> = { status: params.targetStatus };
      let eventType = "CALLED";

      if (params.targetStatus === "CALLED") {
        data.calledAt = now;
        eventType = "CALLED";
      } else if (params.targetStatus === "IN_SERVICE") {
        data.startedAt = now;
        eventType = "STARTED";
      } else if (params.targetStatus === "DONE") {
        if (!ticket.startedAt) data.startedAt = ticket.calledAt ?? now;
        data.finishedAt = now;
        eventType = "FINISHED";
      } else if (params.targetStatus === "NO_SHOW") {
        data.finishedAt = now;
        eventType = "NO_SHOW";
      }

      const updated = await tx.ticket.update({
        where: { id: ticket.id },
        data,
      });

      if (params.targetStatus === "DONE" || params.targetStatus === "NO_SHOW") {
        await tx.shareLink.updateMany({
          where: { ticketId: ticket.id, revokedAt: null },
          data: { revokedAt: now },
        });
      }

      await tx.queueEvent.create({
        data: {
          ticketId: ticket.id,
          actorId: params.actorId,
          type: eventType,
          note: `Status alterado para ${params.targetStatus}`,
        },
      });

      return { ok: true as const, ticket: updated };
    })
  );
}

export async function addWalkInPerson(params: {
  establishmentSlug: string;
  serviceId: number;
  guestName: string;
  actorId: number;
}) {
  return withDbWrite(() =>
    prisma.$transaction(async (tx) => {
      const establishment = await tx.establishment.findUnique({
        where: { slug: params.establishmentSlug },
        include: {
          queue: true,
          services: { where: { id: params.serviceId, active: true } },
        },
      });

      if (!establishment || !establishment.queue) {
        return { ok: false as const, error: "Estabelecimento não encontrado." };
      }
      const service = establishment.services[0];
      if (!service) {
        return { ok: false as const, error: "Atendimento inválido." };
      }

      const updatedQueue = await tx.queue.update({
        where: { id: establishment.queue.id },
        data: { ticketSeq: { increment: 1 } },
      });

      const code = formatTicketCode(
        establishment.codePrefix,
        updatedQueue.ticketSeq
      );

      const ticket = await tx.ticket.create({
        data: {
          code,
          queueId: establishment.queue.id,
          serviceId: service.id,
          guestName: params.guestName.trim(),
          status: "WAITING",
        },
      });

      await tx.queueEvent.create({
        data: {
          ticketId: ticket.id,
          actorId: params.actorId,
          type: "ADDED_WALK_IN",
          note: `Adicionado presencialmente (${service.name})`,
        },
      });

      const waitingCount = await tx.ticket.count({
        where: { queueId: establishment.queue.id, status: "WAITING" },
      });

      return {
        ok: true as const,
        ticket,
        serviceName: service.name,
        waitingCount,
      };
    })
  );
}

export async function updateQueueSettings(params: {
  establishmentSlug: string;
  avgMinutesPerPerson: number;
  maxSize: number;
  status: QueueStatus;
}) {
  return withDbWrite(async () => {
    const establishment = await prisma.establishment.findUnique({
      where: { slug: params.establishmentSlug },
      include: { queue: true },
    });
    if (!establishment || !establishment.queue) return null;

    return prisma.queue.update({
      where: { id: establishment.queue.id },
      data: {
        avgMinutesPerPerson: params.avgMinutesPerPerson,
        maxSize: params.maxSize,
        status: params.status,
      },
    });
  });
}

/**
 * Avança a fila de verdade no banco (usado pelo /demo e pelo atalho de apresentação).
 */
export async function advanceDemoQueue(establishmentSlug: string) {
  return withDbWrite(() =>
    prisma.$transaction(async (tx) => {
      const establishment = await tx.establishment.findUnique({
        where: { slug: establishmentSlug },
        include: {
          queue: {
            include: {
              tickets: {
                where: { status: { in: ["WAITING", "CALLED", "IN_SERVICE"] } },
                orderBy: { joinedAt: "asc" },
              },
            },
          },
        },
      });

      if (!establishment || !establishment.queue) {
        return { ok: false as const, message: "Fila não encontrada." };
      }

      const tickets = establishment.queue.tickets;
      const inService = tickets.find((t) => t.status === "IN_SERVICE");
      const called = tickets.find((t) => t.status === "CALLED");
      const nextWaiting = tickets.find((t) => t.status === "WAITING");
      const now = new Date();

      if (inService) {
        await tx.ticket.update({
          where: { id: inService.id },
          data: { status: "DONE", finishedAt: now },
        });
        await tx.queueEvent.create({
          data: {
            ticketId: inService.id,
            type: "FINISHED",
            note: "Avanço via modo demonstração",
          },
        });
        return {
          ok: true as const,
          action: "FINISHED",
          message: `Atendimento de ${inService.guestName} (${inService.code}) encerrado.`,
        };
      }

      if (called) {
        await tx.ticket.update({
          where: { id: called.id },
          data: { status: "IN_SERVICE", startedAt: now },
        });
        await tx.queueEvent.create({
          data: {
            ticketId: called.id,
            type: "STARTED",
            note: "Iniciado via modo demonstração",
          },
        });
        return {
          ok: true as const,
          action: "STARTED",
          message: `${called.guestName} (${called.code}) iniciou o atendimento.`,
        };
      }

      if (nextWaiting) {
        await tx.ticket.update({
          where: { id: nextWaiting.id },
          data: { status: "CALLED", calledAt: now },
        });
        await tx.queueEvent.create({
          data: {
            ticketId: nextWaiting.id,
            type: "CALLED",
            note: "Chamado via modo demonstração",
          },
        });
        return {
          ok: true as const,
          action: "CALLED",
          message: `${nextWaiting.guestName} (${nextWaiting.code}) foi chamado para a recepção!`,
        };
      }

      return {
        ok: true as const,
        action: "EMPTY",
        message: "Não há mais pessoas aguardando nesta fila.",
      };
    })
  );
}
