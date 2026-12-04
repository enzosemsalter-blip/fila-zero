import { NextResponse } from "next/server";
import { searchEstablishments } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? undefined;
  const city = searchParams.get("city") ?? undefined;
  const category = searchParams.get("category") ?? undefined;

  const results = await searchEstablishments({ q, city, category });
  return NextResponse.json({ establishments: results });
}
