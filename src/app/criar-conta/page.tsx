"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";

export default function CriarContaPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível criar sua conta.");
        return;
      }
      router.push(
        `/confirmar-email?demo=${encodeURIComponent(data.verifyToken ?? "")}`
      );
      router.refresh();
    } catch {
      setError("Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      title="Criar sua conta"
      subtitle="Use uma conta para acompanhar suas filas de qualquer dispositivo."
    >
      {error && (
        <div className="mb-5 rounded-[16px] bg-[rgba(185,228,232,0.52)] border border-[#167D8D] p-4 text-[14px] font-semibold text-[#071B2B]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
        <div className="flex flex-col gap-[7px]">
          <label
            htmlFor="name"
            className="text-[13px] font-semibold text-[#071B2B]"
          >
            Nome completo
          </label>
          <input
            id="name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Como quer ser chamado na fila"
            className="h-[46px] px-[14px] rounded-[11px] bg-[#EEEEEE] border border-[#167D8D] text-[14px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.5)] focus:outline-none focus:ring-2 focus:ring-[#167D8D]"
          />
        </div>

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
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo de 8 caracteres"
            className="h-[46px] px-[14px] rounded-[11px] bg-[#EEEEEE] border border-[#167D8D] text-[14px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.5)] focus:outline-none focus:ring-2 focus:ring-[#167D8D]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold hover:opacity-95 transition-opacity disabled:opacity-60"
        >
          {loading ? "Criando conta..." : "Criar conta"}
        </button>

        <Link
          href="/entrar"
          className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 w-fit"
        >
          Já tenho conta
        </Link>
      </form>
    </AuthSplitShell>
  );
}
