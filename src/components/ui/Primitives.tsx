import React from "react";
import { QueueAvatar } from "@/components/ui/QueueAvatar";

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
  size = "md",
}: {
  count: number;
  maxShow?: number;
  numbered?: boolean;
  size?: "sm" | "md";
}) {
  const shown = Math.min(count, maxShow);
  const overflow = count - shown;

  if (count === 0) {
    return (
      <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[rgba(7,27,43,0.68)]">
        <span className="size-2 rounded-full bg-[#167D8D]" />
        Fila livre no momento
      </span>
    );
  }

  return (
    <div
      className={`flex items-center flex-wrap ${
        numbered ? "gap-2.5" : "-space-x-2.5"
      }`}
    >
      {Array.from({ length: shown }).map((_, idx) => (
        <QueueAvatar
          key={idx}
          index={idx}
          size={size}
          showPosition={numbered ? idx + 1 : undefined}
          label={`Posição ${idx + 1} na fila`}
        />
      ))}
      {overflow > 0 && (
        <span
          className={`relative z-10 inline-flex items-center justify-center rounded-full bg-[#E5F4F6] border-2 border-[#FFFFFF] font-bold text-[#071B2B] tabular-nums shadow-sm ${
            size === "sm"
              ? "h-8 min-w-8 px-2 text-[11px]"
              : "h-10 min-w-10 px-2.5 text-[12px]"
          }`}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
