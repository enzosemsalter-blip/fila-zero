"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function NotifySettingsClient({
  ticketId,
  initialEnabled,
}: {
  ticketId: number;
  initialEnabled: boolean;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [permission, setPermission] = useState<string>("default");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    } else {
      setPermission("unsupported");
    }
  }, []);

  async function saveNotify(nextValue: boolean) {
    setLoading(true);
    try {
      await fetch(`/api/tickets/${ticketId}/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: nextValue }),
      });
      setEnabled(nextValue);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleEnable() {
    if (typeof window !== "undefined" && "Notification" in window) {
      const res = await Notification.requestPermission();
      setPermission(res);
      if (res === "denied") {
        await saveNotify(false);
        return;
      }
    }
    await saveNotify(true);
  }

  if (permission === "denied") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          Notificações bloqueadas
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          Para receber avisos, permita notificações nas configurações do site no navegador.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={handleEnable}
            className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Tentar novamente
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

  if (enabled) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[32px] font-bold text-[#071B2B]">Aviso ativado</h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          Você receberá um aviso quando faltar uma pessoa para o atendimento.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/minha-fila"
            className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Voltar para minha fila
          </Link>
          <button
            type="button"
            onClick={() => saveNotify(false)}
            disabled={loading}
            className="h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Desativar aviso
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-[32px] font-bold text-[#071B2B]">
        Receber aviso da fila
      </h1>
      <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
        Autorize as notificações no navegador para saber quando sua vez estiver chegando. Você ainda pode acompanhar sua posição diretamente pelo Fila Zero.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={handleEnable}
          disabled={loading}
          className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          {loading ? "Ativando..." : "Ativar aviso →"}
        </button>
        <Link
          href="/minha-fila"
          className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
        >
          Agora não
        </Link>
      </div>
    </div>
  );
}
