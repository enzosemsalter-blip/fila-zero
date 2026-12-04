import React from "react";

export function LiveDot({ className = "" }: { className?: string }) {
  return (
    <img
      src="/assets/ellipse-live.svg"
      alt=""
      width={8}
      height={8}
      className={`inline-block shrink-0 ${className}`}
    />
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
    outline: "bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B]",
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
    base: "bg-[#EEEEEE] border border-[rgba(7,27,43,0.23)]",
    soft: "bg-[rgba(185,228,232,0.22)] border border-[rgba(22,125,141,0.65)]",
    card: "bg-[rgba(185,228,232,0.34)] border border-[rgba(7,27,43,0.23)]",
    panel: "bg-[rgba(185,228,232,0.44)] border border-[rgba(22,125,141,0.65)]",
    active: "bg-[rgba(185,228,232,0.65)] border border-[rgba(22,125,141,0.65)]",
    dark: "bg-[#071B2B] text-[#EEEEEE]",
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
            <span className="text-[12px] font-semibold text-[rgba(7,27,43,0.68)]">
              {idx + 1}
            </span>
          )}
        </div>
      ))}
      {overflow > 0 && (
        <span className="text-[13px] font-semibold text-[#071B2B] px-2 py-1 rounded-full bg-[#B9E4E8]">
          +{overflow}
        </span>
      )}
    </div>
  );
}
