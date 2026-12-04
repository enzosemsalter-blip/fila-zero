import { NextResponse } from "next/server";
import {
  getSessionUser,
  setGuestTicketCookie,
} from "@/lib/auth/session";
import { joinQueue } from "@/lib/queue/service";
import { joinQueueSchema } from "@/lib/validators";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await req.json();
    const parsed = joinQueueSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const user = await getSessionUser();
    const result = await joinQueue({
      establishmentSlug: slug,
      serviceId: parsed.data.serviceId,
      guestName: parsed.data.guestName,
      userId: user?.id ?? null,
    });

    if (!result.ok) {
      const status = result.code === "UNAVAILABLE" ? 409 : 404;
      return NextResponse.json(
        { error: result.error, code: result.code },
        { status }
      );
    }

    await setGuestTicketCookie(result.ticket.id);

    return NextResponse.json(
      {
        ticket: result.ticket,
        alreadyActive: result.alreadyActive,
      },
      { status: result.alreadyActive ? 200 : 201 }
    );
  } catch (err) {
    console.error("Erro ao entrar na fila:", err);
    return NextResponse.json(
      { error: "Não foi possível confirmar sua entrada na fila." },
      { status: 500 }
    );
  }
}
