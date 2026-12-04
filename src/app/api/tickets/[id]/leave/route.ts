import { NextResponse } from "next/server";
import {
  clearGuestTicketCookie,
  getGuestTicketId,
  getSessionUser,
} from "@/lib/auth/session";
import { prisma, withDbRead } from "@/lib/db";
import { leaveTicket } from "@/lib/queue/service";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ticketId = Number(id);
  if (!Number.isInteger(ticketId) || ticketId <= 0) {
    return NextResponse.json({ error: "Senha inválida." }, { status: 400 });
  }

  const [user, guestTicketId] = await Promise.all([
    getSessionUser(),
    getGuestTicketId(),
  ]);
  const ticket = await withDbRead(
    () => prisma.ticket.findUnique({ where: { id: ticketId } }),
    { forceFresh: true }
  );

  if (
    !ticket ||
    (ticket.userId !== user?.id && ticket.id !== guestTicketId)
  ) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const res = await leaveTicket(ticket.id, user?.id ?? null);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }

  if (guestTicketId === ticket.id) {
    await clearGuestTicketCookie();
  }

  return NextResponse.json({ ticket: res.ticket });
}
