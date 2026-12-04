import { NextResponse } from "next/server";
import { prisma, withDbWrite } from "@/lib/db";
import { createUserSession, getSessionUser } from "@/lib/auth/session";
import { updateProfileSchema } from "@/lib/validators";

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Nome inválido." },
        { status: 400 }
      );
    }

    const updated = await withDbWrite(() =>
      prisma.user.update({
        where: { id: user.id },
        data: { name: parsed.data.name },
        select: { id: true, name: true, email: true },
      })
    );

    await createUserSession(updated.id);

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Erro ao atualizar perfil:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
