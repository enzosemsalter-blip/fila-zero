import { NextResponse } from "next/server";
import { getGuestTicketId, getSessionUser } from "@/lib/auth/session";
import { prisma, withDbRead } from "@/lib/db";
import { createOrGetShareLink, revokeShareLink } from "@/lib/queue/service";

async function verifyTicketOwner(ticketId: number) {
  const [user, guestTicketId] = await Promise.all([
    getSessionUser(),
    getGuestTicketId(),
  ]);
  const ticket = await withDbRead(
    () => prisma.ticket.findUnique({ where: { id: ticketId } }),
    { forceFresh: true }
  );
  if (!ticket) return null;
  if (ticket.userId !== user?.id && ticket.id !== guestTicketId) return null;
  return ticket;
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ticket = await verifyTicketOwner(Number(id));
  if (!ticket) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const link = await createOrGetShareLink(ticket.id);
  return NextResponse.json({ token: link.token });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ticket = await verifyTicketOwner(Number(id));
  if (!ticket) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  await revokeShareLink(ticket.id);
  return NextResponse.json({ ok: true });
}
