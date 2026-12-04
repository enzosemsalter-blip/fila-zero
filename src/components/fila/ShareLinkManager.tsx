"use client";

import { useState } from "react";
import Link from "next/link";

export function ShareLinkManager({
  ticketId,
  initialToken,
}: {
  ticketId: number;
  initialToken: string | null;
}) {
  const [token, setToken] = useState<string | null>(initialToken);
  const [copied, setCopied] = useState(false);
  const [revoked, setRevoked] = useState(false);
  const [loading, setLoading] = useState(false);

  async function ensureToken(): Promise<string | null> {
    if (token) return token;
    setLoading(true);
    try {
      const res = await fetch(`/api/tickets/${ticketId}/share`, {
        method: "POST",
      });
      const data = await res.json();
      setToken(data.token ?? null);
      setRevoked(false);
      return data.token ?? null;
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    const activeToken = await ensureToken();
    if (!activeToken) return;
    const url = `${window.location.origin}/f/${activeToken}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }

  async function handleRevoke() {
    setLoading(true);
    try {
      await fetch(`/api/tickets/${ticketId}/share`, { method: "DELETE" });
      setToken(null);
      setCopied(false);
      setRevoked(true);
    } finally {
      setLoading(false);
    }
  }

  if (revoked) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          Compartilhamento encerrado
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          Quem tentar abrir o link anterior verá que ele não está mais disponível.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={ensureToken}
            className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Gerar novo link
          </button>
          <Link
            href="/minha-fila"
            className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Voltar para minha fila
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-[32px] font-bold text-[#071B2B]">
        {copied ? "Link copiado" : "Compartilhar minha fila"}
      </h1>
      <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
        {copied
          ? "Cole o link em uma conversa para compartilhar sua posição na fila."
          : "Quem abrir o link pode ver sua posição e a espera. O link expira quando você for chamado ou sair da fila."}
      </p>

      {token && (
        <div className="rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] p-4 flex flex-col gap-1">
          <span className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]">
            LINK DE ACOMPANHAMENTO
          </span>
          <code className="text-[15px] font-semibold text-[#071B2B] break-all">
            /f/{token}
          </code>
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={handleCopy}
          disabled={loading}
          className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          {loading
            ? "Gerando..."
            : token
            ? copied
              ? "✓ Link copiado!"
              : "Copiar link de acompanhamento"
            : "Gerar e copiar link →"}
        </button>

        {token && (
          <Link
            href={`/f/${token}`}
            className="inline-flex items-center justify-center h-[48px] px-5 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[14px] font-semibold"
          >
            Ver como o link aparece
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-6 pt-2">
        <Link
          href="/minha-fila"
          className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4"
        >
          Voltar para minha fila
        </Link>
        {token && (
          <button
            type="button"
            onClick={handleRevoke}
            className="text-[14px] font-semibold text-[rgba(7,27,43,0.68)] underline underline-offset-4 hover:text-[#071B2B]"
          >
            Encerrar compartilhamento
          </button>
        )}
      </div>
    </div>
  );
}
