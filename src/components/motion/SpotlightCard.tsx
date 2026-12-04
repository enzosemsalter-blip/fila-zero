"use client";

import { useRef, useState } from "react";

type CardTone = "white" | "soft" | "panel" | "active" | "dark";

const TONE_CLASSES: Record<CardTone, string> = {
  white:
    "bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] shadow-card hover:border-[#167D8D]/55 hover:shadow-card-hover",
  soft:
    "bg-[#EBF6F8] border border-[rgba(22,125,141,0.38)] shadow-card hover:border-[#167D8D]/70 hover:shadow-card-hover",
  panel:
    "bg-[#E2F3F5] border border-[rgba(22,125,141,0.45)] shadow-card hover:border-[#167D8D]/75 hover:shadow-card-hover",
  active:
    "bg-[#D4EEF1] border border-[#167D8D] shadow-card hover:shadow-card-hover",
  dark:
    "bg-[#071B2B] text-[#EEEEEE] border border-[rgba(185,228,232,0.18)] shadow-card",
};

export function SpotlightCard({
  children,
  className = "",
  tone = "white",
  interactive = true,
  spotlightColor,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  tone?: CardTone;
  interactive?: boolean;
  spotlightColor?: string;
  onClick?: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, visible: false });

  const resolvedSpotlight =
    spotlightColor ??
    (tone === "dark"
      ? "rgba(185, 228, 232, 0.14)"
      : "rgba(22, 125, 141, 0.10)");

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: true,
    });
  }

  const interactiveClasses = interactive
    ? "hover:-translate-y-[6px] active:scale-[0.992] transition-[transform,box-shadow,border-color] duration-200 ease-out motion-reduce:hover:translate-y-0"
    : "transition-[box-shadow,border-color] duration-200";

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, visible: false }))}
      className={`relative overflow-hidden rounded-[24px] p-[24px] will-change-transform ${TONE_CLASSES[tone]} ${interactiveClasses} ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.visible ? 1 : 0,
          background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, ${resolvedSpotlight}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
