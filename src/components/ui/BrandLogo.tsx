import Link from "next/link";

export function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Fila Zero — Página inicial"
      className="inline-flex items-center gap-[11px] shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#167D8D] rounded-[14px]"
    >
      <span className="relative inline-flex items-center justify-center size-[40px] rounded-[13px] bg-gradient-to-br from-[#0A2438] via-[#115B69] to-[#167D8D] shadow-[0_3px_12px_-2px_rgba(7,27,43,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] ring-1 ring-inset ring-white/15 transition-transform duration-300 ease-out group-hover:scale-[1.05] group-hover:-rotate-3">
        <svg
          width="24"
          height="24"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="block"
        >
          <circle
            cx="18"
            cy="18"
            r="9.5"
            stroke="#B9E4E8"
            strokeOpacity="0.3"
            strokeWidth="2.6"
          />
          <path
            d="M22.01 9.39 A9.5 9.5 0 1 0 27.36 19.65"
            stroke="#FFFFFF"
            strokeWidth="2.9"
            strokeLinecap="round"
          />
          <circle cx="26.43" cy="13.61" r="2.25" fill="#B9E4E8" />
        </svg>
      </span>
      <span className="inline-flex items-baseline gap-[4px] font-bold text-[21px] tracking-[-0.035em] leading-none whitespace-nowrap">
        <span className="text-[#071B2B]">Fila</span>
        <span className="text-[#167D8D] transition-colors group-hover:text-[#071B2B]">
          Zero
        </span>
      </span>
    </Link>
  );
}
