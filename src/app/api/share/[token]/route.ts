import { NextResponse } from "next/server";
import { getSharedTicketView } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const data = await getSharedTicketView(token);
  return NextResponse.json(data);
}
