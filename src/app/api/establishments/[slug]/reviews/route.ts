import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import {
  createEstablishmentReview,
  listEstablishmentReviews,
} from "@/lib/queue/service";
import { reviewSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const data = await listEstablishmentReviews(slug);
  if (!data) {
    return NextResponse.json(
      { error: "Estabelecimento não encontrado." },
      { status: 404 }
    );
  }
  return NextResponse.json(data);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Entre na sua conta para avaliar este atendimento." },
      { status: 401 }
    );
  }

  try {
    const { slug } = await params;
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Avaliação inválida." },
        { status: 400 }
      );
    }

    const result = await createEstablishmentReview({
      slug,
      userId: user.id,
      stars: parsed.data.stars,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("Erro ao salvar avaliação:", err);
    return NextResponse.json(
      { error: "Não foi possível registrar sua avaliação." },
      { status: 500 }
    );
  }
}
