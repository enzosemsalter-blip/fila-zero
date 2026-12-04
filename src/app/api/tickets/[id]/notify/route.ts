import { NextResponse } from "next/server";
import { getGuestTicketId, getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { setTicketNotify } from "@/lib/queue/service";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ticketId = Number(id);
  if (!Number.isInteger(ticketId) || ticketId <= 0) {
    return NextResponse.json({ error: "Senha inválida." }, { status: 400 });
  }

  const body = await req.json();
  const enabled = Boolean(body.enabled);

  const user = await getSessionUser();
  const guestTicketId = await getGuestTicketId();
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });

  if (
    !ticket ||
    (ticket.userId !== user?.id && ticket.id !== guestTicketId)
  ) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const updated = await setTicketNotify(ticket.id, enabled);
  return NextResponse.json({ ticket: updated });
}
