"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type Variant = "primary" | "secondary" | "ice" | "ghost";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-[#071B2B] text-[#FFFFFF] hover:bg-[#0D2A42] shadow-[0_2px_10px_rgba(7,27,43,0.16)] hover:shadow-[0_6px_18px_rgba(7,27,43,0.22)]",
  secondary:
    "bg-[#FFFFFF] border border-[#167D8D] text-[#071B2B] hover:bg-[#E5F4F6] shadow-sm",
  ice:
    "bg-[#B9E4E8] text-[#071B2B] hover:bg-[#A6DCE2]",
  ghost:
    "bg-transparent text-[#071B2B] hover:bg-[rgba(7,27,43,0.06)]",
};

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function MagneticButton({
  children,
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  className = "",
  title,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  variant?: Variant;
  className?: string;
  title?: string;
}) {
  const elRef = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const nextId = useRef(0);

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (disabled) return;
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      return;
    }
    const rect = elRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setOffset({
      x: Math.max(-4, Math.min(4, relX * 3.5)),
      y: Math.max(-3, Math.min(3, relY * 3)),
    });
  }

  function handleMouseLeave() {
    setOffset({ x: 0, y: 0 });
  }

  function spawnRipple(e: React.MouseEvent<HTMLElement>) {
    if (disabled) return;
    const rect = elRef.current?.getBoundingClientRect();
    if (!rect) return;
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const id = ++nextId.current;
    setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);
  }

  const sharedClass = `group relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-[16px] text-[15px] font-semibold transition-all duration-150 select-none hover:-translate-y-[1.5px] active:translate-y-[1px] active:scale-[0.985] disabled:opacity-60 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${className}`;

  const innerContent = (
    <>
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="fz-ripple pointer-events-none absolute rounded-full bg-current"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            opacity: 0.25,
          }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  const style: React.CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
  };

  if (href) {
    return (
      <Link
        href={href}
        ref={(node) => {
          elRef.current = node;
        }}
        title={title}
        style={style}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={(e) => {
          spawnRipple(e);
          onClick?.(e);
        }}
        className={sharedClass}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      title={title}
      ref={(node) => {
        elRef.current = node;
      }}
      style={style}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => {
        spawnRipple(e);
        onClick?.(e);
      }}
      className={sharedClass}
    >
      {innerContent}
    </button>
  );
}
