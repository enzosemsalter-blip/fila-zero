"use client";

import { useState } from "react";
import Link from "next/link";

export function EditProfileForm({
  initialName,
  email,
}: {
  initialName: string;
  email: string;
}) {
  const [name, setName] = useState(initialName);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao atualizar perfil.");
        return;
      }
      setSaved(true);
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }

  if (saved) {
    return (
      <div className="flex flex-col gap-5">
        <div className="rounded-[18px] bg-[#B9E4E8] border border-[#167D8D] p-5">
          <p className="font-bold text-[18px] text-[#071B2B]">
            Perfil atualizado
          </p>
          <p className="text-[14px] text-[rgba(7,27,43,0.76)] mt-1">
            Suas informações foram salvas.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.location.assign("/conta")}
          className="inline-flex items-center justify-center h-[48px] w-full rounded-[12px] bg-[#071B2B] hover:bg-[#0D2A42] text-[#FFFFFF] text-[15px] font-semibold transition-colors"
        >
          Voltar para minha conta
        </button>
      </div>
    );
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
          className="h-[46px] px-[14px] rounded-[11px] bg-[#FFFFFF] border border-[#167D8D] text-[14px] text-[#071B2B] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
        />
      </div>

      <div className="flex flex-col gap-[7px]">
        <label className="text-[13px] font-semibold text-[rgba(7,27,43,0.68)]">
          E-mail
        </label>
        <input
          type="email"
          disabled
          value={email}
          className="h-[46px] px-[14px] rounded-[11px] bg-[rgba(7,27,43,0.05)] border border-[rgba(7,27,43,0.2)] text-[14px] text-[rgba(7,27,43,0.68)]"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
      >
        {loading ? "Salvando..." : "Salvar alterações"}
      </button>

      <Link
        href="/conta"
        className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 w-fit"
      >
        Cancelar e voltar
      </Link>
    </form>
  );
}
