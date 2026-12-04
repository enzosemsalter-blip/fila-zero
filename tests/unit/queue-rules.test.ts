import { describe, expect, it } from "vitest";
import {
  calculateAverageRating,
  calculateEffectiveAvgMinutes,
  calculatePeopleAhead,
  canJoinQueue,
  canTransitionTicket,
  estimateWaitMinutes,
  formatTicketCode,
  isShareLinkActive,
} from "@/lib/queue/rules";

describe("Regras de negócio da fila (Fila Zero)", () => {
  it("formata o código da senha com zero à esquerda", () => {
    expect(formatTicketCode("hz", 1)).toBe("HZ-001");
    expect(formatTicketCode("HZ", 24)).toBe("HZ-024");
    expect(formatTicketCode("CC", 105)).toBe("CC-105");
  });

  it("calcula quantas pessoas estão na frente em ordem FIFO", () => {
    const base = new Date("2026-12-03T12:00:00Z").getTime();
    const tickets = [
      { id: 1, status: "DONE", joinedAt: new Date(base - 20 * 60_000) },
      { id: 2, status: "WAITING", joinedAt: new Date(base - 15 * 60_000) },
      { id: 3, status: "WAITING", joinedAt: new Date(base - 10 * 60_000) },
      { id: 4, status: "WAITING", joinedAt: new Date(base - 5 * 60_000) },
      { id: 5, status: "WAITING", joinedAt: new Date(base) },
    ];

    expect(calculatePeopleAhead(tickets, 2)).toBe(0);
    expect(calculatePeopleAhead(tickets, 3)).toBe(1);
    expect(calculatePeopleAhead(tickets, 5)).toBe(3);
    expect(calculatePeopleAhead(tickets, 1)).toBe(0);
  });

  it("calcula média móvel dos últimos 30 minutos com fallback", () => {
    const now = new Date("2026-12-03T12:30:00Z");
    const fallback = calculateEffectiveAvgMinutes([], 12, now);
    expect(fallback.minutes).toBe(12);
    expect(fallback.fromSamples).toBe(false);

    const recent = calculateEffectiveAvgMinutes(
      [
        {
          startedAt: new Date("2026-12-03T12:05:00Z"),
          finishedAt: new Date("2026-12-03T12:15:00Z"), // 10 min
        },
        {
          startedAt: new Date("2026-12-03T12:16:00Z"),
          finishedAt: new Date("2026-12-03T12:24:00Z"), // 8 min
        },
      ],
      15,
      now
    );
    expect(recent.minutes).toBe(9);
    expect(recent.trend).toBe("rápido");
    expect(recent.fromSamples).toBe(true);
  });

  it("estima tempo de espera corretamente", () => {
    expect(estimateWaitMinutes(3, 12)).toBe(36);
    expect(estimateWaitMinutes(0, 12)).toBe(4);
  });

  it("bloqueia entrada quando fila está pausada ou lotada", () => {
    expect(
      canJoinQueue({ isOpen: true, queueStatus: "OPEN", waitingCount: 4, maxSize: 50 }).ok
    ).toBe(true);

    expect(
      canJoinQueue({ isOpen: true, queueStatus: "PAUSED", waitingCount: 0, maxSize: 50 }).ok
    ).toBe(false);

    expect(
      canJoinQueue({ isOpen: true, queueStatus: "OPEN", waitingCount: 50, maxSize: 50 }).ok
    ).toBe(false);
  });

  it("respeita a máquina de estados do ticket", () => {
    expect(canTransitionTicket("WAITING", "CALLED")).toBe(true);
    expect(canTransitionTicket("WAITING", "CANCELLED")).toBe(true);
    expect(canTransitionTicket("WAITING", "DONE")).toBe(false);
    expect(canTransitionTicket("CALLED", "IN_SERVICE")).toBe(true);
    expect(canTransitionTicket("CALLED", "NO_SHOW")).toBe(true);
    expect(canTransitionTicket("IN_SERVICE", "DONE")).toBe(true);
    expect(canTransitionTicket("DONE", "WAITING")).toBe(false);
  });

  it("invalida link compartilhado após chamada encerrada ou revogação", () => {
    expect(isShareLinkActive({ revokedAt: null, ticketStatus: "WAITING" })).toBe(true);
    expect(isShareLinkActive({ revokedAt: null, ticketStatus: "CALLED" })).toBe(true);
    expect(isShareLinkActive({ revokedAt: null, ticketStatus: "DONE" })).toBe(false);
    expect(isShareLinkActive({ revokedAt: new Date(), ticketStatus: "WAITING" })).toBe(false);
  });

  it("recalcula a média de estrelas ao adicionar nova avaliação", () => {
    const next = calculateAverageRating({
      currentRating: 4.8,
      currentCount: 4,
      newStars: 5,
    });
    expect(next.reviewCount).toBe(5);
    expect(next.rating).toBe(4.8);

    const fresh = calculateAverageRating({
      currentRating: 0,
      currentCount: 0,
      newStars: 4,
    });
    expect(fresh.reviewCount).toBe(1);
    expect(fresh.rating).toBe(4);
  });
});
