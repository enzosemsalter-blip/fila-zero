"use client";

import { useState } from "react";
import Link from "next/link";

export function JoinQueueForm({
  slug,
  serviceId,
  defaultName,
}: {
  slug: string;
  serviceId: number;
  defaultName: string;
}) {
  const [guestName, setGuestName] = useState(defaultName);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    let redirecting = false;
    try {
      const res = await fetch(`/api/establishments/${slug}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, guestName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível entrar na fila.");
        return;
      }
      redirecting = true;
      window.location.assign("/minha-fila");
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      if (!redirecting) setLoading(false);
    }
  }

  return (
    <form onSubmit={handleConfirm} className="flex flex-col gap-4 mt-2">
      {error && (
        <div className="rounded-[14px] bg-[#B9E4E8] border border-[#167D8D] p-3 text-[14px] font-semibold text-[#071B2B]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label
          htmlFor="guestName"
          className="text-[13px] font-semibold text-[#071B2B]"
        >
          Seu nome para a chamada
        </label>
        <input
          id="guestName"
          type="text"
          required
          minLength={2}
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Ex.: Alex Silva"
          className="h-[48px] px-4 rounded-[12px] bg-[#FFFFFF] border border-[#167D8D] text-[15px] text-[#071B2B] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="h-[52px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold hover:opacity-95 disabled:opacity-60"
        >
          {loading ? "Confirmando vaga..." : "Confirmar entrada na fila →"}
        </button>
        <Link
          href={`/lugar/${slug}`}
          className="inline-flex items-center justify-center h-[52px] px-6 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] hover:bg-[#E5F4F6] text-[#071B2B] text-[15px] font-semibold transition-colors"
        >
          Voltar aos detalhes
        </Link>
      </div>
    </form>
  );
}
