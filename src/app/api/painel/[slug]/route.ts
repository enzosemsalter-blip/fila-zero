import { NextResponse } from "next/server";
import { requireStaffForSlug } from "@/lib/auth/staff";
import { getEstablishmentDashboard } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { user, authorized } = await requireStaffForSlug(slug);
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  if (!authorized) {
    return NextResponse.json(
      { error: "Sem permissão para este estabelecimento." },
      { status: 403 }
    );
  }

  const data = await getEstablishmentDashboard(slug);
  if (!data) {
    return NextResponse.json(
      { error: "Estabelecimento não encontrado." },
      { status: 404 }
    );
  }

  return NextResponse.json(data);
}
