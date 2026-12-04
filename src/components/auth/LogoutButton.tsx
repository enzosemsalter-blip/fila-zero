"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={
        className ||
        "h-[48px] w-full rounded-[12px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
      }
    >
      {loading ? "Saindo..." : "Sair da conta"}
    </button>
  );
}
