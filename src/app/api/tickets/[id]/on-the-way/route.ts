import { NextResponse } from "next/server";
import { getGuestTicketId, getSessionUser } from "@/lib/auth/session";
import { prisma, withDbRead } from "@/lib/db";
import { setTicketOnTheWay } from "@/lib/queue/service";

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

  const updated = await setTicketOnTheWay(ticket.id, user?.id ?? null);
  return NextResponse.json({ ticket: updated });
}
