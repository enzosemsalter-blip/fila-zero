"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function LeaveQueueConfirm({
  ticketId,
  establishmentSlug,
  establishmentName,
}: {
  ticketId: number;
  establishmentSlug: string;
  establishmentName: string;
}) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLeave() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/tickets/${ticketId}/leave`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível sair da fila.");
        return;
      }
      setDone(true);
      router.refresh();
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          Você saiu da fila
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          Sua vaga foi liberada. Você pode entrar novamente quando quiser.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/lugar/${establishmentSlug}`}
            className="inline-flex items-center justify-center h-[50px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Ver o estabelecimento
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center h-[50px] px-6 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] hover:bg-[#E5F4F6] text-[#071B2B] text-[15px] font-semibold transition-colors"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-[32px] font-bold text-[#071B2B]">Sair da fila?</h1>
      <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
        Ao sair, você libera sua vaga e perde sua posição atual.
      </p>

      <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.14)] p-4">
        <p className="font-bold text-[#071B2B]">{establishmentName}</p>
        <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-1">
          Sua vaga será liberada após a confirmação.
        </p>
      </div>

      {error && (
        <p className="text-[14px] font-semibold text-[#071B2B] bg-[#B9E4E8] p-3 rounded-[12px]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={handleLeave}
          disabled={loading}
          className="h-[50px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          {loading ? "Liberando vaga..." : "Confirmar saída"}
        </button>
        <Link
          href="/minha-fila"
          className="inline-flex items-center justify-center h-[50px] px-6 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] hover:bg-[#E5F4F6] text-[#071B2B] text-[15px] font-semibold transition-colors"
        >
          Continuar na fila
        </Link>
      </div>
    </div>
  );
}
