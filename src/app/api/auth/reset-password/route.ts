import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, withDbWrite } from "@/lib/db";
import { hashToken } from "@/lib/auth/crypto";
import { resetPasswordSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const updated = await withDbWrite(async () => {
      const record = await prisma.authToken.findUnique({
        where: { tokenHash },
      });

      if (
        !record ||
        record.type !== "PASSWORD_RESET" ||
        record.usedAt ||
        record.expiresAt.getTime() < Date.now()
      ) {
        return false;
      }

      await prisma.$transaction([
        prisma.user.update({
          where: { id: record.userId },
          data: { passwordHash },
        }),
        prisma.authToken.update({
          where: { id: record.id },
          data: { usedAt: new Date() },
        }),
        prisma.session.deleteMany({
          where: { userId: record.userId },
        }),
      ]);

      return true;
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Link expirado", expired: true },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao redefinir senha:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
