"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordInput({
  id,
  value,
  onChange,
  placeholder = "Digite sua senha",
  minLength,
  required = true,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minLength?: number;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative flex items-center">
      <input
        id={id}
        type={visible ? "text" : "password"}
        required={required}
        minLength={minLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-[46px] pl-[14px] pr-[44px] rounded-[12px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.18)] text-[14px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.48)] focus:outline-none focus:border-[#167D8D] focus:ring-2 focus:ring-[#167D8D]/20 transition-all"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
        className="absolute right-2 size-8 rounded-[8px] inline-flex items-center justify-center text-[rgba(7,27,43,0.55)] hover:text-[#071B2B] hover:bg-[#F2F4F5] transition-colors"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}
