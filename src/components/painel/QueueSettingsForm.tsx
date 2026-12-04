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
  embedded = false,
  onSuccess,
  onClose,
}: {
  slug: string;
  initialAvgMinutes: number;
  initialMaxSize: number;
  initialStatus: QueueStatus;
  embedded?: boolean;
  onSuccess?: () => void;
  onClose?: () => void;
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
      onSuccess?.();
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
        <h2 className="text-[26px] font-bold text-[#071B2B]">
          Pausar novas entradas?
        </h2>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          As pessoas que já estão na fila continuam aguardando atendimento.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => save("PAUSED", "PAUSED")}
            className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] hover:bg-[#0D2A42] text-[#FFFFFF] text-[15px] font-semibold transition-colors disabled:opacity-60"
          >
            Confirmar pausa
          </button>
          <button
            type="button"
            onClick={() => setConfirmPause(false)}
            className="h-[48px] px-6 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] hover:bg-[#E5F4F6] text-[#071B2B] text-[15px] font-semibold transition-colors"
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
        <h2 className="text-[26px] font-bold text-[#071B2B]">Fila pausada</h2>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          Você pode seguir chamando quem já está na fila.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          {embedded && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] hover:bg-[#0D2A42] text-[#FFFFFF] text-[15px] font-semibold transition-colors"
            >
              Concluir
            </button>
          ) : (
            <Link
              href="/painel"
              className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] hover:bg-[#0D2A42] text-[#FFFFFF] text-[15px] font-semibold transition-colors"
            >
              Voltar ao painel
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSavedState("NONE")}
            className="h-[48px] px-6 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] hover:bg-[#E5F4F6] text-[#071B2B] text-[15px] font-semibold transition-colors"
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
        <h2 className="text-[26px] font-bold text-[#071B2B]">
          Configurações salvas
        </h2>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          A espera média e a disponibilidade da fila foram atualizadas.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          {embedded && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] hover:bg-[#0D2A42] text-[#FFFFFF] text-[15px] font-semibold transition-colors"
            >
              Concluir
            </button>
          ) : (
            <Link
              href="/painel"
              className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] hover:bg-[#0D2A42] text-[#FFFFFF] text-[15px] font-semibold transition-colors"
            >
              Voltar ao painel
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSavedState("NONE")}
            className="h-[48px] px-6 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] hover:bg-[#E5F4F6] text-[#071B2B] text-[15px] font-semibold transition-colors"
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
      {!embedded && (
        <>
          <h1 className="text-[32px] font-bold text-[#071B2B]">
            Configurar fila
          </h1>
          <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
            Defina a espera média e se novas pessoas podem entrar.
          </p>
        </>
      )}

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
          className="h-[46px] px-4 rounded-[11px] bg-[#FFFFFF] border border-[#167D8D] text-[15px] text-[#071B2B] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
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
          className="h-[46px] px-4 rounded-[11px] bg-[#FFFFFF] border border-[#167D8D] text-[15px] text-[#071B2B] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
        />
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] hover:bg-[#0D2A42] text-[#FFFFFF] text-[15px] font-semibold transition-colors disabled:opacity-60"
        >
          {loading ? "Salvando..." : "Salvar configurações"}
        </button>

        {status === "OPEN" ? (
          <button
            type="button"
            onClick={() => setConfirmPause(true)}
            className="h-[48px] px-6 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] hover:bg-[#E5F4F6] text-[#071B2B] text-[15px] font-semibold transition-colors"
          >
            Pausar novas entradas
          </button>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={() => save("OPEN", "SAVED")}
            className="h-[48px] px-6 rounded-[16px] bg-[#B9E4E8] border border-[#167D8D] hover:bg-[#A6DCE2] text-[#071B2B] text-[15px] font-semibold transition-colors"
          >
            Reabrir fila agora
          </button>
        )}

        {embedded && onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center h-[48px] px-5 text-[14px] font-semibold text-[#071B2B] hover:text-[#167D8D] underline underline-offset-4 transition-colors"
          >
            Fechar
          </button>
        ) : (
          <Link
            href="/painel"
            className="inline-flex items-center justify-center h-[48px] px-5 text-[14px] font-semibold text-[#071B2B] hover:text-[#167D8D] underline underline-offset-4 transition-colors"
          >
            Voltar ao painel
          </Link>
        )}
      </div>
    </form>
  );
}
