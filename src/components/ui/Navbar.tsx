import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import type { SessionUser } from "@/lib/auth/session";

export function Navbar({
  user,
  activePath = "/",
}: {
  user: SessionUser | null;
  activePath?: string;
}) {
  const isStaff = (user?.staffEstablishments.length ?? 0) > 0;

  return (
    <header className="w-full max-w-[1200px] mx-auto px-4 md:px-0 pt-[20px]">
      <nav className="min-h-[76px] flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(7,27,43,0.12)] pb-3">
        <BrandLogo />

        <div className="flex items-center gap-5 md:gap-[34px] text-[15px] order-3 md:order-2 w-full md:w-auto justify-center md:justify-start pt-2 md:pt-0">
          <Link
            href="/"
            className={
              activePath === "/"
                ? "font-semibold text-[#071B2B]"
                : "text-[rgba(7,27,43,0.68)] hover:text-[#071B2B] transition-colors"
            }
          >
            Explorar
          </Link>
          <Link
            href="/minha-fila"
            className={
              activePath.startsWith("/minha-fila")
                ? "font-semibold text-[#071B2B]"
                : "text-[rgba(7,27,43,0.68)] hover:text-[#071B2B] transition-colors"
            }
          >
            Minha fila
          </Link>
          <Link
            href="/como-funciona"
            className={
              activePath === "/como-funciona"
                ? "font-semibold text-[#071B2B]"
                : "text-[rgba(7,27,43,0.68)] hover:text-[#071B2B] transition-colors"
            }
          >
            Como funciona
          </Link>
          <Link
            href="/para-negocios"
            className={
              activePath === "/para-negocios" || activePath.startsWith("/painel")
                ? "font-semibold text-[#071B2B]"
                : "text-[rgba(7,27,43,0.68)] hover:text-[#071B2B] transition-colors"
            }
          >
            Para negócios
          </Link>
        </div>

        <div className="flex items-center gap-[14px] md:gap-[20px] order-2 md:order-3">
          {user ? (
            <>
              {isStaff && (
                <Link
                  href="/painel"
                  className="text-[14px] md:text-[15px] font-semibold text-[#167D8D] hover:underline whitespace-nowrap"
                >
                  Painel
                </Link>
              )}
              <Link
                href="/conta"
                className="inline-flex items-center justify-center h-[46px] md:h-[52px] px-5 rounded-[16px] bg-[rgba(185,228,232,0.52)] hover:bg-[#B9E4E8] text-[#071B2B] font-semibold text-[14px] md:text-[15px] transition-colors whitespace-nowrap"
              >
                {user.name.split(" ")[0]}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/entrar"
                className="font-semibold text-[15px] text-[#071B2B] hover:opacity-80 whitespace-nowrap"
              >
                Entrar
              </Link>
              <Link
                href="/criar-conta"
                className="inline-flex items-center justify-center h-[46px] md:h-[52px] px-5 md:w-[150px] rounded-[16px] bg-[rgba(185,228,232,0.52)] hover:bg-[#B9E4E8] text-[#071B2B] font-semibold text-[15px] transition-colors whitespace-nowrap"
              >
                Criar conta
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
