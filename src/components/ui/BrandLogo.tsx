import Link from "next/link";

export function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-[10px] shrink-0 group focus:outline-none"
    >
      <span className="relative inline-flex items-center justify-center size-[44px] rounded-[14px] bg-[#167D8D] text-[#EEEEEE] font-bold text-[18px] shadow-sm transition-transform group-hover:scale-[1.03]">
        0
      </span>
      <span className="font-bold text-[22px] tracking-[-0.02em] text-[#071B2B] whitespace-nowrap">
        fila zero
      </span>
    </Link>
  );
}
