"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Card, LiveDot } from "@/components/ui/Primitives";
import type { TicketLiveDTO } from "@/components/fila/LiveQueueTracker";

type SharedPayload =
  | { state: "NOT_FOUND" | "REVOKED" }
  | { state: "ACTIVE" | "ENDED"; details: TicketLiveDTO };

export function SharedQueueView({
  token,
  initialData,
}: {
  token: string;
  initialData: SharedPayload;
}) {
  const [data, setData] = useState<SharedPayload>(initialData);
  const [initialAhead] = useState<number | null>(
    initialData.state === "ACTIVE" ? initialData.details.peopleAhead : null
  );

  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const res = await fetch(`/api/share/${token}`, { cache: "no-store" });
        if (res.ok) {
          const json = (await res.json()) as SharedPayload;
          setData(json);
        }
      } catch {
        // ignora falha transitória de rede
      }
    }, 4000);
    return () => clearInterval(id);
  }, [token]);

  if (
    data.state === "NOT_FOUND" ||
    data.state === "REVOKED" ||
    !("details" in data)
  ) {
    return (
      <Card tone="base" className="max-w-[680px] flex flex-col gap-4">
        <Badge className="w-fit">COMPARTILHAMENTO</Badge>
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          Link indisponível
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          Este link de acompanhamento foi encerrado ou não existe mais.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold w-fit"
        >
          Buscar minhas próprias filas
        </Link>
      </Card>
    );
  }

  if (data.state === "ENDED") {
    return (
      <Card tone="base" className="max-w-[680px] flex flex-col gap-4">
        <Badge className="w-fit">COMPARTILHAMENTO</Badge>
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          A espera terminou
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          O atendimento foi chamado ou encerrado. O acompanhamento público desta fila foi concluído.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold w-fit"
        >
          Buscar minhas próprias filas
        </Link>
      </Card>
    );
  }

  const d = data.details;
  const advanced = initialAhead !== null && d.peopleAhead < initialAhead;

  return (
    <Card tone="panel" className="max-w-[720px] flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Badge>
          <LiveDot /> COMPARTILHAMENTO AO VIVO
        </Badge>
        <span className="text-[13px] font-semibold text-[#071B2B]">
          Código {d.code}
        </span>
      </div>

      <div>
        <h1 className="text-[32px] font-bold text-[#071B2B]">
          {advanced ? "A fila avançou" : "Acompanhar uma fila"}
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)] mt-1">
          {advanced
            ? "Confira a atualização mais recente do acompanhamento."
            : "A posição e o tempo de espera mudam conforme os atendimentos avançam."}
        </p>
      </div>

      <div className="rounded-[20px] bg-[#FFFFFF] border border-[#167D8D] p-5 flex flex-col gap-2">
        <p className="text-[18px] font-bold text-[#071B2B]">
          {d.establishment.name} · {d.service.name}
        </p>
        <p className="text-[15px] text-[#167D8D] font-bold">
          {d.status === "CALLED"
            ? "Chamado agora para a recepção!"
            : `${d.peopleAhead} ${
                d.peopleAhead === 1 ? "pessoa à frente" : "pessoas à frente"
              } · Aproximadamente ${d.estimatedWait} min`}
        </p>
        <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
          Acompanhando vaga de {d.guestName}
        </p>
      </div>

      <Link
        href="/"
        className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold w-fit"
      >
        Buscar minhas próprias filas
      </Link>
    </Card>
  );
}
