import { NextResponse } from "next/server";
import { advanceDemoQueue } from "@/lib/queue/service";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const slug =
      typeof body.slug === "string" && body.slug
        ? body.slug
        : "clinica-horizonte";

    const result = await advanceDemoQueue(slug);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Erro no demo advance:", err);
    return NextResponse.json(
      { ok: false, message: "Não foi possível avançar a fila." },
      { status: 500 }
    );
  }
}
