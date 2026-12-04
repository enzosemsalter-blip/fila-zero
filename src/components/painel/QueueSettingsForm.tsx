"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { QueueStatus } from "@/lib/validators";

export function QueueSettingsForm({
  slug,
  initialAvgMinutes,
  initialMaxSize,
  initialStatus,
}: {
  slug: string;
  initialAvgMinutes: number;
  initialMaxSize: number;
  initialStatus: QueueStatus;
}) {
  const router = useRouter();
  const [avgMinutesPerPerson, setAvgMinutesPerPerson] = useState(initialAvgMinutes);
  const [maxSize, setMaxSize] = useState(initialMaxSize);
  const [status, setStatus] = useState<QueueStatus>(initialStatus);
  const [confirmPause, setConfirmPause] = useState(false);
  const [savedState, setSavedState] = useState<"NONE" | "SAVED" | "PAUSED">("NONE");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function save(nextStatus: QueueStatus, stateToShow: "SAVED" | "PAUSED") {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/painel/${slug}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avgMinutesPerPerson,
          maxSize,
          status: nextStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao salvar configurações.");
        return;
      }
      setStatus(nextStatus);
      setConfirmPause(false);
      setSavedState(stateToShow);
      router.refresh();
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }

  if (confirmPause) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          Pausar novas entradas?
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          As pessoas que já estão na fila continuam aguardando atendimento.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => save("PAUSED", "PAUSED")}
            className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Confirmar pausa
          </button>
          <button
            type="button"
            onClick={() => setConfirmPause(false)}
            className="h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Continuar com a fila aberta
          </button>
        </div>
      </div>
    );
  }

  if (savedState === "PAUSED") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[32px] font-bold text-[#071B2B]">Fila pausada</h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          Você pode seguir chamando quem já está na fila.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/painel"
            className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Voltar ao painel
          </Link>
          <button
            type="button"
            onClick={() => setSavedState("NONE")}
            className="h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Editar configurações
          </button>
        </div>
      </div>
    );
  }

  if (savedState === "SAVED") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          Configurações salvas
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          A espera média e a disponibilidade da fila foram atualizadas.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/painel"
            className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Voltar ao painel
          </Link>
          <button
            type="button"
            onClick={() => setSavedState("NONE")}
            className="h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Editar configurações
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(status, "SAVED");
      }}
      className="flex flex-col gap-4"
    >
      <h1 className="text-[32px] font-bold text-[#071B2B]">Configurar fila</h1>
      <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
        Defina a espera média e se novas pessoas podem entrar.
      </p>

      {error && (
        <div className="rounded-[14px] bg-[#B9E4E8] border border-[#167D8D] p-3 text-[14px] font-semibold text-[#071B2B]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="avg" className="text-[13px] font-semibold text-[#071B2B]">
          Tempo médio por pessoa (minutos)
        </label>
        <input
          id="avg"
          type="number"
          min={1}
          max={180}
          value={avgMinutesPerPerson}
          onChange={(e) => setAvgMinutesPerPerson(Number(e.target.value))}
          className="h-[46px] px-4 rounded-[11px] bg-[#EEEEEE] border border-[#167D8D] text-[15px] text-[#071B2B]"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="maxSize" className="text-[13px] font-semibold text-[#071B2B]">
          Limite máximo de pessoas na fila
        </label>
        <input
          id="maxSize"
          type="number"
          min={1}
          max={500}
          value={maxSize}
          onChange={(e) => setMaxSize(Number(e.target.value))}
          className="h-[46px] px-4 rounded-[11px] bg-[#EEEEEE] border border-[#167D8D] text-[15px] text-[#071B2B]"
        />
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          {loading ? "Salvando..." : "Salvar configurações"}
        </button>

        {status === "OPEN" ? (
          <button
            type="button"
            onClick={() => setConfirmPause(true)}
            className="h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Pausar novas entradas
          </button>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={() => save("OPEN", "SAVED")}
            className="h-[48px] px-6 rounded-[16px] bg-[#B9E4E8] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Reabrir fila agora
          </button>
        )}

        <Link
          href="/painel"
          className="inline-flex items-center justify-center h-[48px] px-5 text-[14px] font-semibold text-[#071B2B] underline underline-offset-4"
        >
          Voltar ao painel
        </Link>
      </div>
    </form>
  );
}
