import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/auth/crypto";

export async function POST(req: Request) {
  try {
    const { token } = await req.json();
    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Token inválido." }, { status: 400 });
    }

    const tokenHash = hashToken(token);
    const record = await prisma.authToken.findUnique({
      where: { tokenHash },
    });

    if (
      !record ||
      record.type !== "EMAIL_VERIFY" ||
      record.usedAt ||
      record.expiresAt.getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: "Este link de confirmação expirou ou já foi utilizado." },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.authToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      prisma.user.update({
        where: { id: record.userId },
        data: { emailVerifiedAt: new Date() },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao confirmar e-mail:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
