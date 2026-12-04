"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";

export default function EntrarPage() {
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
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorTitle(data.error ?? "Confira seus dados de acesso");
        setErrorDetail(
          data.detail ??
            "O e-mail ou a senha não conferem. Revise os dados e tente novamente."
        );
        return;
      }
      router.push(data.user?.isStaff ? "/painel" : "/minha-fila");
      router.refresh();
    } catch {
      setErrorTitle("Erro de conexão");
      setErrorDetail("Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo() {
    setEmail("alex@exemplo.com");
    setPassword("FilaZero@2026");
  }

  return (
    <AuthSplitShell
      title="Entrar na sua conta"
      subtitle="Acompanhe suas filas e veja quando é sua vez."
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
            E-mail
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.com"
            className="h-[46px] px-[14px] rounded-[11px] bg-[#EEEEEE] border border-[#167D8D] text-[14px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.5)] focus:outline-none focus:ring-2 focus:ring-[#167D8D]"
          />
        </div>

        <div className="flex flex-col gap-[7px]">
          <label
            htmlFor="password"
            className="text-[13px] font-semibold text-[#071B2B]"
          >
            Senha
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Digite sua senha"
            className="h-[46px] px-[14px] rounded-[11px] bg-[#EEEEEE] border border-[#167D8D] text-[14px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.5)] focus:outline-none focus:ring-2 focus:ring-[#167D8D]"
          />
        </div>

        <Link
          href="/recuperar-senha"
          className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 w-fit"
        >
          Esqueci minha senha
        </Link>

        <button
          type="submit"
          disabled={loading}
          className="h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold hover:opacity-95 transition-opacity disabled:opacity-60"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>

        <div className="flex items-center justify-between pt-1">
          <Link
            href="/criar-conta"
            className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4"
          >
            Criar conta
          </Link>
          <button
            type="button"
            onClick={fillDemo}
            className="text-[13px] font-semibold text-[#167D8D] hover:underline"
          >
            Usar conta de teste (Alex Silva)
          </button>
        </div>

        <div className="pt-3 border-t border-[rgba(7,27,43,0.12)]">
          <Link
            href="/painel/entrar"
            className="text-[13px] font-semibold text-[rgba(7,27,43,0.76)] hover:text-[#071B2B]"
          >
            É de um estabelecimento? Entrar no painel da equipe →
          </Link>
        </div>
      </form>
    </AuthSplitShell>
  );
}
