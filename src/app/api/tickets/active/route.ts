import { NextResponse } from "next/server";
import { getGuestTicketId, getSessionUser } from "@/lib/auth/session";
import { findLatestTicketForViewer } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  const guestTicketId = await getGuestTicketId();

  const ticket = await findLatestTicketForViewer({
    userId: user?.id ?? null,
    guestTicketId,
  });

  return NextResponse.json({ ticket });
}
