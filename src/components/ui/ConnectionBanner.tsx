"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function ConnectionBanner({ hasError }: { hasError?: boolean }) {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!offline && !hasError) return null;

  return (
    <div className="mb-6 rounded-[24px] bg-[rgba(185,228,232,0.44)] border border-[#167D8D] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-wide text-[#071B2B]">
          CONEXÃO · ÚLTIMA ATUALIZAÇÃO CONHECIDA
        </p>
        <p className="font-bold text-[18px] text-[#071B2B] mt-1">
          Não foi possível atualizar
        </p>
        <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
          Confira sua conexão para ver a posição e o tempo de espera mais recentes. A posição pode ter mudado enquanto você estava sem conexão.
        </p>
      </div>
      <Link
        href="/"
        className="shrink-0 inline-flex items-center justify-center h-[44px] px-5 rounded-[14px] bg-[#071B2B] text-[#EEEEEE] text-[14px] font-semibold"
      >
        Voltar ao início
      </Link>
    </div>
  );
}
