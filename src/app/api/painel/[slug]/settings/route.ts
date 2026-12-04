import { NextResponse } from "next/server";
import { requireStaffForSlug } from "@/lib/auth/staff";
import { updateQueueSettings } from "@/lib/queue/service";
import { queueConfigSchema } from "@/lib/validators";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { user, authorized } = await requireStaffForSlug(slug);
  if (!user || !authorized) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const body = await req.json();
  const parsed = queueConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Configuração inválida." },
      { status: 400 }
    );
  }

  const queue = await updateQueueSettings({
    establishmentSlug: slug,
    avgMinutesPerPerson: parsed.data.avgMinutesPerPerson,
    maxSize: parsed.data.maxSize,
    status: parsed.data.status,
  });

  if (!queue) {
    return NextResponse.json(
      { error: "Fila não encontrada." },
      { status: 404 }
    );
  }

  return NextResponse.json({ queue });
}
