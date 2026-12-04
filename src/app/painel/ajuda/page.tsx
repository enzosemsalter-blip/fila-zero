import Link from "next/link";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";

export default function PainelAjudaPage() {
  return (
    <AuthSplitShell
      title="Ajuda com o acesso da equipe"
      subtitle="Orientações para atendentes e responsáveis pelo estabelecimento."
      backHref="/painel/entrar"
      backLabel="Voltar ao login da equipe"
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-[18px] bg-[rgba(185,228,232,0.44)] border border-[#167D8D] p-5 flex flex-col gap-2">
          <p className="font-bold text-[#071B2B]">Conta de demonstração</p>
          <p className="text-[14px] text-[#071B2B]">
            <strong>E-mail:</strong> equipe@horizonte.com
          </p>
          <p className="text-[14px] text-[#071B2B]">
            <strong>Senha:</strong> FilaZero@2026
          </p>
          <p className="text-[13px] text-[rgba(7,27,43,0.76)] mt-1">
            Esta conta já está vinculada como proprietária da Clínica Horizonte no banco SQLite inicial.
          </p>
        </div>

        <Link
          href="/painel/entrar"
          className="inline-flex items-center justify-center h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          Ir para o login da equipe
        </Link>
      </div>
    </AuthSplitShell>
  );
}
