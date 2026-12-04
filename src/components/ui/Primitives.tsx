import React from "react";

export function LiveDot({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-flex size-2.5 shrink-0 ${className}`}>
      <span
        aria-hidden="true"
        className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#167D8D]"
      />
      <span className="relative inline-flex rounded-full size-2.5 bg-[#167D8D]" />
    </span>
  );
}

export function Badge({
  children,
  variant = "ice",
  className = "",
}: {
  children: React.ReactNode;
  variant?: "ice" | "dark" | "outline";
  className?: string;
}) {
  const styles = {
    ice: "bg-[#B9E4E8] text-[#071B2B]",
    dark: "bg-[#071B2B] text-[#EEEEEE]",
    outline: "bg-[#FFFFFF] border border-[#167D8D] text-[#071B2B]",
  }[variant];

  return (
    <span
      className={`inline-flex items-center justify-center gap-2 h-[32px] px-[12px] rounded-[16px] text-[13px] font-semibold whitespace-nowrap ${styles} ${className}`}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  tone = "base",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "base" | "soft" | "card" | "panel" | "active" | "dark";
  className?: string;
}) {
  const tones = {
    base: "bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] shadow-card",
    soft: "bg-[#EBF6F8] border border-[rgba(22,125,141,0.40)] shadow-card",
    card: "bg-[#E5F4F6] border border-[rgba(22,125,141,0.32)] shadow-card",
    panel: "bg-[#E2F3F5] border border-[rgba(22,125,141,0.45)] shadow-card",
    active: "bg-[#D4EEF1] border border-[#167D8D] shadow-card",
    dark: "bg-[#071B2B] text-[#EEEEEE] shadow-card",
  }[tone];

  return (
    <div className={`rounded-[24px] p-[24px] ${tones} ${className}`}>
      {children}
    </div>
  );
}

export function QueueAvatarRow({
  count,
  maxShow = 5,
  numbered = true,
}: {
  count: number;
  maxShow?: number;
  numbered?: boolean;
}) {
  const shown = Math.min(count, maxShow);
  const overflow = count - shown;

  if (count === 0) {
    return (
      <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
        Sem pessoas aguardando agora.
      </p>
    );
  }

  return (
    <div className="flex items-center gap-[12px] flex-wrap">
      {Array.from({ length: shown }).map((_, idx) => (
        <div key={idx} className="flex flex-col items-center gap-[4px] w-[40px]">
          <img
            src="/assets/pessoa-na-fila.svg"
            alt={`Pessoa ${idx + 1}`}
            width={32}
            height={40}
            className="block"
          />
          {numbered && (
            <span className="text-[12px] font-semibold text-[rgba(7,27,43,0.68)] tabular-nums">
              {idx + 1}
            </span>
          )}
        </div>
      ))}
      {overflow > 0 && (
        <span className="text-[13px] font-semibold text-[#071B2B] px-2.5 py-1 rounded-full bg-[#B9E4E8] tabular-nums">
          +{overflow}
        </span>
      )}
    </div>
  );
}
