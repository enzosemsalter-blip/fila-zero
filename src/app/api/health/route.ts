import { NextResponse } from "next/server";
import { isBlobSyncEnabled, prisma, withDbRead } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [establishments, waitingTickets] = await withDbRead(
      () =>
        Promise.all([
          prisma.establishment.count(),
          prisma.ticket.count({ where: { status: "WAITING" } }),
        ]),
      { forceFresh: true }
    );

    return NextResponse.json({
      ok: true,
      database: "sqlite",
      storage: isBlobSyncEnabled() ? "sqlite+blob" : "sqlite",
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
