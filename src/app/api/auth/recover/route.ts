import { NextResponse } from "next/server";
import { prisma, withDbWrite } from "@/lib/db";
import { generateOpaqueToken, hashToken } from "@/lib/auth/crypto";
import { recoverSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = recoverSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "E-mail inválido." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const rawToken = generateOpaqueToken(24);

    const demoResetToken = await withDbWrite(async () => {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) return null;

      await prisma.authToken.create({
        data: {
          userId: user.id,
          type: "PASSWORD_RESET",
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() + 1000 * 60 * 30),
        },
      });
      return rawToken;
    });

    return NextResponse.json({
      ok: true,
      demoResetToken,
    });
  } catch (err) {
    console.error("Erro na recuperação de senha:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
