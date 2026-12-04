import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, withDbWrite } from "@/lib/db";
import { generateOpaqueToken, hashToken } from "@/lib/auth/crypto";
import { createUserSession } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const rawToken = generateOpaqueToken(24);
    const tokenHash = hashToken(rawToken);

    const created = await withDbWrite(async () => {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return { conflict: true as const };
      }

      const user = await prisma.user.create({
        data: {
          name: parsed.data.name,
          email,
          passwordHash,
          role: "CUSTOMER",
          authTokens: {
            create: {
              type: "EMAIL_VERIFY",
              tokenHash,
              expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
            },
          },
        },
      });
      return { conflict: false as const, user };
    });

    if (created.conflict) {
      return NextResponse.json(
        { error: "Já existe uma conta cadastrada com este e-mail." },
        { status: 409 }
      );
    }

    const user = created.user;
    await createUserSession(user.id);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        verifyToken: rawToken,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Erro no cadastro:", err);
    return NextResponse.json(
      { error: "Não foi possível criar sua conta agora." },
      { status: 500 }
    );
  }
}
