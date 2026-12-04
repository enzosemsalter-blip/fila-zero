"use client";

import { useState } from "react";

export function LogoutButton({ className = "" }: { className?: string }) {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.assign("/");
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={
        className ||
        "h-[48px] w-full rounded-[12px] bg-[#071B2B] hover:bg-[#0D2A42] text-[#FFFFFF] text-[15px] font-semibold transition-colors disabled:opacity-60"
      }
    >
      {loading ? "Saindo..." : "Sair da conta"}
    </button>
  );
}
