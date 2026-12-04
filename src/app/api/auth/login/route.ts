import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, withDbRead } from "@/lib/db";
import { createUserSession } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await withDbRead(() =>
      prisma.user.findUnique({
        where: { email },
        include: { staffRoles: true },
      })
    );

    if (!user) {
      return NextResponse.json(
        {
          error: "Confira seus dados de acesso",
          detail: "O e-mail ou a senha não conferem. Revise os dados e tente novamente.",
        },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        {
          error: "Confira seus dados de acesso",
          detail: "O e-mail ou a senha não conferem. Revise os dados e tente novamente.",
        },
        { status: 401 }
      );
    }

    if (body.staffOnly && user.staffRoles.length === 0 && user.role !== "ADMIN") {
      return NextResponse.json(
        {
          error: "Acesso ao painel indisponível",
          detail: "Esta conta não está vinculada à equipe de nenhum estabelecimento.",
        },
        { status: 403 }
      );
    }

    await createUserSession(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isStaff: user.staffRoles.length > 0,
      },
    });
  } catch (err) {
    console.error("Erro no login:", err);
    return NextResponse.json(
      { error: "Erro interno ao autenticar." },
      { status: 500 }
    );
  }
}
