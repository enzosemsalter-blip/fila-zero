import Link from "next/link";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { prisma, withDbWrite } from "@/lib/db";
import { hashToken } from "@/lib/auth/crypto";

export const dynamic = "force-dynamic";

export default async function ConfirmarEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; demo?: string }>;
}) {
  const { token, demo } = await searchParams;

  let verified = false;
  let expired = false;

  if (token) {
    const tokenHash = hashToken(token);
    const ok = await withDbWrite(async () => {
      const record = await prisma.authToken.findUnique({ where: { tokenHash } });
      if (
        !record ||
        record.type !== "EMAIL_VERIFY" ||
        record.usedAt ||
        record.expiresAt.getTime() < Date.now()
      ) {
        return false;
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
      return true;
    });
    if (ok) verified = true;
    else expired = true;
  }

  if (verified) {
    return (
      <AuthSplitShell
        title="E-mail confirmado!"
        subtitle="Sua conta já está ativa para acompanhar suas filas em qualquer dispositivo."
      >
        <div className="flex flex-col gap-4">
          <Link
            href="/minha-fila"
            className="inline-flex items-center justify-center h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Ir para minha fila
          </Link>
          <Link
            href="/conta"
            className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4"
          >
            Ver minha conta
          </Link>
        </div>
      </AuthSplitShell>
    );
  }

  if (expired) {
    return (
      <AuthSplitShell
        title="Link expirado"
        subtitle="Este link de confirmação não é mais válido."
      >
        <Link
          href="/entrar"
          className="inline-flex items-center justify-center h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          Voltar ao login
        </Link>
      </AuthSplitShell>
    );
  }

  return (
    <AuthSplitShell
      title="Confirme seu e-mail"
      subtitle="Enviamos um link de confirmação para o endereço informado no cadastro."
    >
      <div className="flex flex-col gap-5">
        <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
          Abra o link no seu e-mail para ativar a conta.
        </p>

        {demo && (
          <div className="rounded-[18px] bg-[#B9E4E8] border border-[#167D8D] p-4">
            <p className="text-[12px] font-bold uppercase text-[#071B2B]">
              Modo demonstração (sem SMTP)
            </p>
            <p className="text-[13px] text-[#071B2B] mt-1">
              Como o ambiente acadêmico não usa servidor de e-mail externo, clique abaixo para confirmar agora:
            </p>
            <Link
              href={`/confirmar-email?token=${encodeURIComponent(demo)}`}
              className="mt-3 inline-flex items-center justify-center h-[42px] px-4 rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[14px] font-semibold"
            >
              Confirmar meu e-mail agora →
            </Link>
          </div>
        )}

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
