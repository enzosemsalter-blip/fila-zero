"use client";

import { useEffect, useRef } from "react";

export function DotGridBackground({
  variant = "light",
  className = "",
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId = 0;
    const mouse = { x: -1000, y: -1000 };
    const gap = 26;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const baseColor =
        variant === "dark"
          ? "rgba(185, 228, 232, 0.16)"
          : "rgba(7, 27, 43, 0.11)";
      const activeColor =
        variant === "dark"
          ? "rgba(185, 228, 232, 0.65)"
          : "rgba(22, 125, 141, 0.52)";

      const radiusInfluence = 110;

      for (let x = gap / 2; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          const dx = mouse.x - x;
          const dy = mouse.y - y;
          const dist = Math.hypot(dx, dy);
          const proximity =
            !prefersReduced && dist < radiusInfluence
              ? 1 - dist / radiusInfluence
              : 0;

          const r = 1.1 + proximity * 1.3;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = proximity > 0.15 ? activeColor : baseColor;
          ctx.fill();
        }
      }
    };

    const loop = () => {
      draw();
      if (!prefersReduced) {
        animationFrameId = window.requestAnimationFrame(loop);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    resize();
    draw();
    if (!prefersReduced) {
      animationFrameId = window.requestAnimationFrame(loop);
    }

    const parent = canvas.parentElement;
    window.addEventListener("resize", resize, { passive: true });
    parent?.addEventListener("mousemove", handleMouseMove, { passive: true });
    parent?.addEventListener("mouseleave", handleMouseLeave, { passive: true });

    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      parent?.removeEventListener("mousemove", handleMouseMove);
      parent?.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    />
  );
}
