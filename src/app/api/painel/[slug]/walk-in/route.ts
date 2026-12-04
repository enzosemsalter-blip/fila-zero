import { NextResponse } from "next/server";
import { requireStaffForSlug } from "@/lib/auth/staff";
import { addWalkInPerson } from "@/lib/queue/service";
import { walkInSchema } from "@/lib/validators";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { user, authorized } = await requireStaffForSlug(slug);
  if (!user || !authorized) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const body = await req.json();
  const parsed = walkInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 }
    );
  }

  const res = await addWalkInPerson({
    establishmentSlug: slug,
    serviceId: parsed.data.serviceId,
    guestName: parsed.data.guestName,
    actorId: user.id,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }

  return NextResponse.json(res, { status: 201 });
}
