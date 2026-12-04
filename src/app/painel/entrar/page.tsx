"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { MagneticButton } from "@/components/motion/MagneticButton";

export default function PainelEntrarPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorTitle, setErrorTitle] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorTitle(null);
    setErrorDetail(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, staffOnly: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorTitle(data.error ?? "Confira seus dados de acesso");
        setErrorDetail(
          data.detail ??
            "Revise seu e-mail e senha de equipe ou solicite acesso ao administrador."
        );
        return;
      }
      router.push("/painel");
      router.refresh();
    } catch {
      setErrorTitle("Erro de conexão");
      setErrorDetail("Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  }

  function fillStaffDemo() {
    setEmail("equipe@horizonte.com");
    setPassword("FilaZero@2026");
  }

  return (
    <AuthSplitShell
      title="Entrar no painel da equipe"
      subtitle="Acesse o gerenciamento de filas do seu estabelecimento."
      sideTitle="Fila mais clara para todo mundo."
      sideSubtitle="As pessoas acompanham a fila pelo celular e sua equipe chama a próxima com um toque."
    >
      {errorTitle && (
        <div className="mb-5 rounded-[16px] bg-[rgba(185,228,232,0.52)] border border-[#167D8D] p-4">
          <p className="font-bold text-[15px] text-[#071B2B]">{errorTitle}</p>
          <p className="text-[13px] text-[rgba(7,27,43,0.76)] mt-1">
            {errorDetail}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
        <div className="flex flex-col gap-[7px]">
          <label
            htmlFor="email"
            className="text-[13px] font-semibold text-[#071B2B]"
          >
            E-mail da equipe
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="equipe@horizonte.com"
            className="h-[46px] px-[14px] rounded-[11px] bg-[#FFFFFF] border border-[#167D8D] text-[14px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.5)] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
          />
        </div>

        <div className="flex flex-col gap-[7px]">
          <label
            htmlFor="password"
            className="text-[13px] font-semibold text-[#071B2B]"
          >
            Senha
          </label>
          <PasswordInput
            id="password"
            required
            value={password}
            onChange={setPassword}
            placeholder="Digite sua senha"
          />
        </div>

        <MagneticButton
          type="submit"
          disabled={loading}
          variant="primary"
          className="h-[48px] w-full justify-center"
        >
          {loading ? "Entrando..." : "Acessar painel →"}
        </MagneticButton>

        <div className="flex items-center justify-between flex-wrap gap-2">
          <Link
            href="/painel/ajuda"
            className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4"
          >
            Ajuda com o acesso da equipe
          </Link>
          <button
            type="button"
            onClick={fillStaffDemo}
            className="text-[13px] font-semibold text-[#167D8D] hover:underline"
          >
            Usar conta da Clínica Horizonte
          </button>
        </div>
      </form>
    </AuthSplitShell>
  );
}
