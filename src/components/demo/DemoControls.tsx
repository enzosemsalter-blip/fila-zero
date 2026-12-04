"use client";

import { useState } from "react";

export function DemoControls() {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function advance(slug: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/demo/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await res.json();
      setMessage(data.message ?? "Fila atualizada.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => advance("clinica-horizonte")}
          className="h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
        >
          {loading
            ? "Atualizando banco..."
            : "Avançar fila da Clínica Horizonte (SQLite) →"}
        </button>
      </div>
      {message && (
        <p className="text-[14px] font-semibold text-[#071B2B] bg-[#B9E4E8] border border-[#167D8D] rounded-[14px] px-4 py-3">
          {message}
        </p>
      )}
    </div>
  );
}
