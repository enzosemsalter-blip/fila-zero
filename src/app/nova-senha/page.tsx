import Link from "next/link";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { prisma, withDbRead } from "@/lib/db";
import { hashToken } from "@/lib/auth/crypto";
import { NewPasswordForm } from "@/components/auth/NewPasswordForm";

export const dynamic = "force-dynamic";

export default async function NovaSenhaPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  let isValid = false;
  if (token) {
    const record = await withDbRead(
      () =>
        prisma.authToken.findUnique({
          where: { tokenHash: hashToken(token) },
        }),
      { forceFresh: true }
    );
    isValid = Boolean(
      record &&
        record.type === "PASSWORD_RESET" &&
        !record.usedAt &&
        record.expiresAt.getTime() > Date.now()
    );
  }

  if (!token || !isValid) {
    return (
      <AuthSplitShell
        title="Link expirado"
        subtitle="Solicite um novo link para redefinir sua senha."
      >
        <div className="flex flex-col gap-4">
          <Link
            href="/recuperar-senha"
            className="inline-flex items-center justify-center h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Solicitar outro link
          </Link>
          <Link
            href="/entrar"
            className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 w-fit"
          >
            Voltar ao login
          </Link>
        </div>
      </AuthSplitShell>
    );
  }

  return (
    <AuthSplitShell
      title="Criar nova senha"
      subtitle="Escolha uma senha com pelo menos 8 caracteres."
    >
      <NewPasswordForm token={token} />
    </AuthSplitShell>
  );
}
