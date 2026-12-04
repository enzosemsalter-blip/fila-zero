"use client";

import { useState } from "react";
import Link from "next/link";

export function NewPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    let redirecting = false;
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível atualizar a senha.");
        return;
      }
      redirecting = true;
      window.location.assign("/entrar");
    } catch {
      setError("Erro de conexão.");
    } finally {
      if (!redirecting) setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
      {error && (
        <div className="rounded-[16px] bg-[#B9E4E8] border border-[#167D8D] p-4 text-[14px] font-semibold text-[#071B2B]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-[7px]">
        <label
          htmlFor="password"
          className="text-[13px] font-semibold text-[#071B2B]"
        >
          Nova senha
        </label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo de 8 caracteres"
          className="h-[46px] px-[14px] rounded-[11px] bg-[#FFFFFF] border border-[#167D8D] text-[14px] text-[#071B2B] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
      >
        {loading ? "Salvando..." : "Salvar nova senha"}
      </button>

      <Link
        href="/recuperar-senha"
        className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 w-fit"
      >
        Solicitar outro link
      </Link>
    </form>
  );
}
