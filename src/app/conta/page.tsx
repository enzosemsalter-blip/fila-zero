import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ContaPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/entrar");
  }

  return (
    <AuthSplitShell
      title="Minha conta"
      subtitle="Gerencie o acesso e volte a acompanhar suas filas."
    >
      <div className="flex flex-col gap-5">
        <div className="rounded-[18px] bg-[rgba(185,228,232,0.44)] border border-[#167D8D] p-5 flex flex-col gap-2">
          <p className="text-[15px] text-[#071B2B]">
            <strong>Nome</strong> · {user.name}
          </p>
          <p className="text-[15px] text-[#071B2B]">
            <strong>E-mail</strong> · {user.email}
          </p>
          <p className="text-[13px] text-[rgba(7,27,43,0.68)] pt-1">
            {user.emailVerifiedAt
              ? "✓ E-mail confirmado"
              : "E-mail aguardando confirmação"}
          </p>
        </div>

        <LogoutButton />

        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/conta/editar"
            className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4"
          >
            Editar perfil
          </Link>
          <Link
            href="/minha-fila"
            className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4"
          >
            Minha fila ativa
          </Link>
          {user.staffEstablishments.length > 0 && (
            <Link
              href="/painel"
              className="text-[14px] font-semibold text-[#167D8D] underline underline-offset-4"
            >
              Painel do estabelecimento
            </Link>
          )}
        </div>
      </div>
    </AuthSplitShell>
  );
}
