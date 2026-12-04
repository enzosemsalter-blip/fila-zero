"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function WalkInForm({
  slug,
  services,
}: {
  slug: string;
  services: { id: number; name: string; avgMinutes: number }[];
}) {
  const router = useRouter();
  const [guestName, setGuestName] = useState("");
  const [serviceId, setServiceId] = useState(services[0]?.id ?? 0);
  const [added, setAdded] = useState<{
    guestName: string;
    serviceName: string;
    code: string;
    waitingCount: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/painel/${slug}/walk-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName, serviceId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao adicionar pessoa.");
        return;
      }
      setAdded({
        guestName: data.ticket.guestName,
        serviceName: data.serviceName,
        code: data.ticket.code,
        waitingCount: data.waitingCount,
      });
      setGuestName("");
      router.refresh();
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }

  if (added) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          Pessoa adicionada
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
          {added.guestName} entrou no final da fila para {added.serviceName} (Código{" "}
          <strong>{added.code}</strong>).
        </p>

        <div className="rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] p-4">
          <p className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
            AGORA NA FILA
          </p>
          <p className="text-[18px] font-bold text-[#071B2B] mt-1">
            {added.waitingCount}{" "}
            {added.waitingCount === 1 ? "pessoa aguardando" : "pessoas aguardando"}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => setAdded(null)}
            className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Adicionar outra pessoa
          </button>
          <Link
            href="/painel"
            className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Voltar ao painel
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-[32px] font-bold text-[#071B2B]">Adicionar pessoa</h1>
      <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
        Use esta opção para incluir quem chegou ao estabelecimento sem entrar pelo site.
      </p>

      {error && (
        <div className="rounded-[14px] bg-[#B9E4E8] border border-[#167D8D] p-3 text-[14px] font-semibold text-[#071B2B]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="guestName" className="text-[13px] font-semibold text-[#071B2B]">
          Nome da pessoa
        </label>
        <input
          id="guestName"
          type="text"
          required
          minLength={2}
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Ex.: Joana Lima"
          className="h-[46px] px-4 rounded-[11px] bg-[#EEEEEE] border border-[#167D8D] text-[15px] text-[#071B2B]"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="serviceId" className="text-[13px] font-semibold text-[#071B2B]">
          Atendimento
        </label>
        <select
          id="serviceId"
          value={serviceId}
          onChange={(e) => setServiceId(Number(e.target.value))}
          className="h-[46px] px-4 rounded-[11px] bg-[#EEEEEE] border border-[#167D8D] text-[15px] font-semibold text-[#071B2B]"
        >
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} (~{s.avgMinutes} min)
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          {loading ? "Adicionando..." : "Adicionar à fila →"}
        </button>
        <Link
          href="/painel"
          className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
        >
          Cancelar e voltar
        </Link>
      </div>
    </form>
  );
}
