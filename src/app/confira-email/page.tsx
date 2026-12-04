import Link from "next/link";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";

export const dynamic = "force-dynamic";

export default async function ConfiraEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const { demo } = await searchParams;

  return (
    <AuthSplitShell
      title="Confira seu e-mail"
      subtitle="Se o endereço estiver cadastrado, você receberá um link para criar uma nova senha."
    >
      <div className="flex flex-col gap-5">
        <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
          Confira também a pasta de spam.
        </p>

        {demo && (
          <div className="rounded-[18px] bg-[#B9E4E8] border border-[#167D8D] p-4">
            <p className="text-[12px] font-bold uppercase text-[#071B2B]">
              Modo demonstração (sem SMTP)
            </p>
            <p className="text-[13px] text-[#071B2B] mt-1">
              Token de recuperação gerado no banco SQLite. Clique para definir uma nova senha:
            </p>
            <Link
              href={`/nova-senha?token=${encodeURIComponent(demo)}`}
              className="mt-3 inline-flex items-center justify-center h-[42px] px-4 rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[14px] font-semibold"
            >
              Abrir link de recuperação →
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
