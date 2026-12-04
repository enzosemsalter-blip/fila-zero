import { NextResponse } from "next/server";
import { requireStaffForSlug } from "@/lib/auth/staff";
import {
  getEstablishmentDashboard,
  transitionTicketByStaff,
} from "@/lib/queue/service";
import type { TicketStatus } from "@/lib/validators";

const ACTION_TO_STATUS: Record<string, TicketStatus> = {
  call: "CALLED",
  start: "IN_SERVICE",
  finish: "DONE",
  "no-show": "NO_SHOW",
};

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ slug: string; id: string; action: string }> }
) {
  const { slug, id, action } = await params;
  const targetStatus = ACTION_TO_STATUS[action];
  if (!targetStatus) {
    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  }

  const { user, authorized } = await requireStaffForSlug(slug);
  if (!user || !authorized) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const ticketId = Number(id);
  if (!Number.isInteger(ticketId) || ticketId <= 0) {
    return NextResponse.json({ error: "Ticket inválido." }, { status: 400 });
  }

  const res = await transitionTicketByStaff({
    ticketId,
    targetStatus,
    actorId: user.id,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }

  const dashboard = await getEstablishmentDashboard(slug);
  return NextResponse.json({ ticket: res.ticket, dashboard });
}
