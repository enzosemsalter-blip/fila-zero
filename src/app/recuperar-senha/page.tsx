"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";

export default function RecuperarSenhaPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Informe um e-mail válido.");
        return;
      }
      const query = data.demoResetToken
        ? `?demo=${encodeURIComponent(data.demoResetToken)}`
        : "";
      router.push(`/confira-email${query}`);
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      title="Recuperar senha"
      subtitle="Informe o e-mail da sua conta para solicitar um link de recuperação."
    >
      {error && (
        <div className="mb-4 rounded-[16px] bg-[#B9E4E8] border border-[#167D8D] p-4 text-[14px] font-semibold text-[#071B2B]">
          {error}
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
            className="h-[46px] px-[14px] rounded-[11px] bg-[#FFFFFF] border border-[#167D8D] text-[14px] text-[#071B2B] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          {loading ? "Enviando..." : "Enviar link de recuperação"}
        </button>

        <Link
          href="/entrar"
          className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 w-fit"
        >
          Voltar ao login
        </Link>
      </form>
    </AuthSplitShell>
  );
}
