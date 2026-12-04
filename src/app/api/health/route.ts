import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [establishments, waitingTickets] = await Promise.all([
      prisma.establishment.count(),
      prisma.ticket.count({ where: { status: "WAITING" } }),
    ]);

    return NextResponse.json({
      ok: true,
      database: "sqlite",
      establishments,
      waitingTickets,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { ok: false, error: "Database unavailable" },
      { status: 500 }
    );
  }
}
