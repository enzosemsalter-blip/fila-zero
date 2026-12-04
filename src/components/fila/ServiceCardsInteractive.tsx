"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Dialog } from "@/components/material/Dialog";
import { useToast } from "@/components/material/ToastProvider";

export interface ServiceItemDTO {
  id: number;
  name: string;
  description: string;
  avgMinutes: number;
  isReturn: boolean;
}

export function ServiceCardsInteractive({
  slug,
  establishmentName,
  available,
  waitingCount,
  estimatedWait,
  services,
  defaultName,
}: {
  slug: string;
  establishmentName: string;
  available: boolean;
  waitingCount: number;
  estimatedWait: number;
  services: ServiceItemDTO[];
  defaultName: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedService, setSelectedService] = useState<ServiceItemDTO | null>(
    null
  );
  const [guestName, setGuestName] = useState(defaultName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleQuickJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/establishments/${slug}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          guestName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível confirmar sua vaga.");
        return;
      }

      toast({
        title: `Senha ${data.ticket.code} confirmada!`,
        description: `Você entrou na fila de ${establishmentName}.`,
        variant: "success",
      });
      setSelectedService(null);
      router.push("/minha-fila");
      router.refresh();
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  const primaryService = services[0] ?? null;

  return (
    <>
      <div className="flex flex-col gap-4">
        {services.map((service, index) => (
          <SpotlightCard
            key={service.id}
            tone="white"
            onClick={() => {
              setError(null);
              setSelectedService(service);
            }}
            className="p-[22px] flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[18px] font-semibold text-[#071B2B]">
                  {service.name}
                </h3>
                <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
                  {service.description}
                </p>
              </div>
              <span className="text-[16px] font-semibold text-[#071B2B] whitespace-nowrap tabular-nums">
                ~{service.avgMinutes} min
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[14px] font-semibold text-[#071B2B]">
                {available
                  ? "✓ Disponível para entrar"
                  : "Fila temporariamente indisponível"}
              </span>

              <MagneticButton
                onClick={(e) => {
                  e.stopPropagation();
                  setError(null);
                  setSelectedService(service);
                }}
                variant={index === 0 && available ? "primary" : "secondary"}
                className="h-[50px] px-6"
              >
                <span>Entrar na fila</span>
                <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </MagneticButton>
            </div>
          </SpotlightCard>
        ))}
      </div>

      {/* Barra fixa inferior no mobile para ergonomia de polegar */}
      {primaryService && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[rgba(7,27,43,0.12)] px-4 py-3 flex items-center justify-between gap-3 shadow-dialog">
          <div className="min-w-0">
            <p className="text-[12px] font-bold text-[#167D8D] uppercase truncate">
              {available ? "Fila aberta" : "Fila pausada"}
            </p>
            <p className="text-[14px] font-bold text-[#071B2B] tabular-nums">
              {available
                ? `${waitingCount} pessoas · ~${estimatedWait} min`
                : "Indisponível agora"}
            </p>
          </div>
          <MagneticButton
            onClick={() => {
              setError(null);
              setSelectedService(primaryService);
            }}
            className="h-[46px] px-5 shrink-0"
          >
            Entrar na fila →
          </MagneticButton>
        </div>
      )}

      {/* Modal de entrada em 1 clique sem trocar de página */}
      <Dialog
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        badge={available ? "ENTRADA NA FILA" : "DISPONIBILIDADE"}
        title={
          !available
            ? "Fila indisponível"
            : selectedService?.isReturn
            ? "Entrar na fila de retorno?"
            : "Entrar na fila?"
        }
        description={
          !available
            ? "Este estabelecimento fechou a fila ou atingiu o limite de pessoas."
            : "Confira o serviço antes de confirmar sua vaga."
        }
      >
        {!available ? (
          <div className="pt-2">
            <MagneticButton
              onClick={() => setSelectedService(null)}
              className="h-[46px] px-6 w-full"
            >
              Entendi
            </MagneticButton>
          </div>
        ) : (
          selectedService && (
            <form onSubmit={handleQuickJoin} className="flex flex-col gap-4">
              <div className="rounded-[16px] bg-[#E5F4F6] border border-[#167D8D]/35 p-4">
                <p className="text-[15px] font-bold text-[#071B2B]">
                  {establishmentName} · {selectedService.name}
                </p>
                <p className="text-[13px] text-[rgba(7,27,43,0.72)] mt-1 tabular-nums">
                  {selectedService.isReturn
                    ? "Sua posição e o tempo estimado aparecem após a confirmação."
                    : `${waitingCount} ${
                        waitingCount === 1 ? "pessoa" : "pessoas"
                      } na fila · Aproximadamente ${estimatedWait} min`}
                </p>
              </div>

              {error && (
                <div className="rounded-[12px] bg-[#B9E4E8] border border-[#167D8D] p-3 text-[13px] font-semibold text-[#071B2B]">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="quick-guest-name"
                  className="text-[13px] font-semibold text-[#071B2B]"
                >
                  Seu nome para a chamada
                </label>
                <input
                  id="quick-guest-name"
                  type="text"
                  required
                  minLength={2}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Ex.: Alex Silva"
                  className="h-[46px] px-4 rounded-[12px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.18)] text-[15px] text-[#071B2B] focus:outline-none focus:border-[#167D8D] focus:ring-2 focus:ring-[#167D8D]/20"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-1">
                <MagneticButton
                  variant="secondary"
                  onClick={() => setSelectedService(null)}
                  className="h-[46px] px-5"
                >
                  Cancelar
                </MagneticButton>
                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="h-[46px] px-6"
                >
                  {submitting ? "Confirmando..." : "Confirmar entrada →"}
                </MagneticButton>
              </div>
            </form>
          )
        )}
      </Dialog>
    </>
  );
}
