"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Menu, Search } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LiveDot } from "@/components/ui/Primitives";
import { Drawer } from "@/components/material/Drawer";
import { useCommandSearch } from "@/components/product/AppProviders";

interface NavUserSummary {
  id: number;
  name: string;
  isStaff: boolean;
}

interface ActiveTicketPill {
  code: string;
  status: string;
  estimatedWait: number;
}

const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Explorar", match: (p: string) => p === "/" || p.startsWith("/buscar") },
  { href: "/minha-fila", label: "Minha fila", match: (p: string) => p.startsWith("/minha-fila") },
  { href: "/como-funciona", label: "Como funciona", match: (p: string) => p === "/como-funciona" },
  {
    href: "/para-negocios",
    label: "Para negócios",
    match: (p: string) => p === "/para-negocios" || p.startsWith("/painel"),
  },
];

const STAFF_NAV_LINKS = [
  { href: "/", label: "Explorar", match: (p: string) => p === "/" || p.startsWith("/buscar") },
  { href: "/painel", label: "Painel", match: (p: string) => p === "/painel" },
  {
    href: "/painel/configurar",
    label: "Configurar fila",
    match: (p: string) =>
      p.startsWith("/painel/configurar") || p.startsWith("/painel/adicionar"),
  },
];

export function StickyNavbar({
  user,
  activePath = "/",
}: {
  user: NavUserSummary | null;
  activePath?: string;
}) {
  const navLinks = user?.isStaff ? STAFF_NAV_LINKS : PUBLIC_NAV_LINKS;
  const { openSearch } = useCommandSearch();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activePill, setActivePill] = useState<ActiveTicketPill | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function checkActiveTicket() {
      try {
        const res = await fetch("/api/tickets/active", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        const t = data.ticket;
        if (
          t &&
          (t.status === "WAITING" ||
            t.status === "CALLED" ||
            t.status === "IN_SERVICE")
        ) {
          setActivePill({
            code: t.code,
            status: t.status,
            estimatedWait: t.estimatedWait,
          });
        } else {
          setActivePill(null);
        }
      } catch {
        // ignora erro de rede em background
      }
    }
    checkActiveTicket();
    const id = window.setInterval(checkActiveTicket, 10000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [activePath]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          scrolled
            ? "bg-white/80 backdrop-blur-xl border-b border-[rgba(7,27,43,0.08)] shadow-[0_1px_12px_rgba(7,27,43,0.04)]"
            : "bg-[#F5F7F8]/85 backdrop-blur-md border-b border-[rgba(7,27,43,0.06)]"
        }`}
      >
        <div className="w-full max-w-[1200px] mx-auto px-4 md:px-0 h-[76px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo />
            {activePill && (
              <Link
                href="/minha-fila"
                className="hidden sm:inline-flex items-center gap-2 h-[30px] px-3 rounded-full bg-[#B9E4E8] border border-[#167D8D]/40 text-[12px] font-bold text-[#071B2B] hover:bg-[#A6DCE2] transition-colors tabular-nums whitespace-nowrap shrink-0"
              >
                <LiveDot />
                <span>
                  {activePill.status === "CALLED"
                    ? `${activePill.code} · É sua vez!`
                    : `${activePill.code} · ~${activePill.estimatedWait} min`}
                </span>
              </Link>
            )}
          </div>

          {/* Navegação desktop com indicador deslizante */}
          <nav className="hidden md:flex items-center gap-1 text-[15px] whitespace-nowrap">
            {navLinks.map((item) => {
              const active = item.match(activePath);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3.5 py-2 rounded-[12px] whitespace-nowrap transition-colors ${
                    active
                      ? "font-semibold text-[#071B2B]"
                      : "text-[rgba(7,27,43,0.68)] hover:text-[#071B2B]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-[12px] bg-[#E5F4F6] border border-[rgba(22,125,141,0.22)] z-0"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Ações direita */}
          <div className="flex items-center gap-2.5 md:gap-3">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Abrir busca rápida"
              className="inline-flex items-center gap-2 h-[40px] px-3.5 rounded-full bg-[#FFFFFF] border border-[rgba(7,27,43,0.12)] hover:border-[#167D8D] hover:-translate-y-[1px] text-[13px] font-semibold text-[rgba(7,27,43,0.72)] hover:text-[#071B2B] transition-all shadow-sm"
            >
              <Search className="size-4 text-[#167D8D]" />
              <span className="hidden lg:inline">Buscar…</span>
              <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[11px] font-bold bg-[#F5F7F8] rounded-full text-[rgba(7,27,43,0.65)]">
                ⌘K
              </kbd>
            </button>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <Link
                  href="/conta"
                  className="inline-flex items-center justify-center h-[42px] px-5 rounded-full bg-[#B9E4E8] hover:bg-[#A6DCE2] text-[#071B2B] font-semibold text-[14px] transition-colors whitespace-nowrap"
                >
                  {user.name.split(" ")[0]}
                </Link>
              ) : (
                <>
                  <Link
                    href="/entrar"
                    className="font-semibold text-[14px] text-[#071B2B] hover:opacity-80 whitespace-nowrap px-2"
                  >
                    Entrar
                  </Link>
                  <Link
                    href="/criar-conta"
                    className="inline-flex items-center justify-center h-[42px] px-5 rounded-full bg-[#071B2B] hover:bg-[#0D2A42] hover:-translate-y-[1px] text-[#FFFFFF] font-semibold text-[14px] shadow-sm transition-all whitespace-nowrap"
                  >
                    Criar conta
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              aria-label="Abrir menu"
              onClick={() => setMobileOpen(true)}
              className="md:hidden size-[42px] rounded-[14px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.14)] inline-flex items-center justify-center text-[#071B2B]"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title="Fila Zero"
        subtitle="Navegue pelas áreas do sistema"
      >
        <div className="flex flex-col gap-2">
          {activePill && (
            <Link
              href="/minha-fila"
              onClick={() => setMobileOpen(false)}
              className="mb-2 p-3.5 rounded-[16px] bg-[#E5F4F6] border border-[#167D8D] flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-2 text-[14px] font-bold text-[#071B2B]">
                <LiveDot /> Fila ativa ({activePill.code})
              </span>
              <span className="text-[13px] font-semibold text-[#167D8D] tabular-nums">
                {activePill.status === "CALLED"
                  ? "É sua vez!"
                  : `~${activePill.estimatedWait} min`}
              </span>
            </Link>
          )}

          {navLinks.map((item) => {
            const active = item.match(activePath);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-3 rounded-[14px] text-[15px] font-semibold transition-colors ${
                  active
                    ? "bg-[#071B2B] text-[#EEEEEE]"
                    : "text-[#071B2B] hover:bg-[#F2F4F5]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="my-3 border-t border-[rgba(7,27,43,0.10)]" />

          {user ? (
            <>
              {user.isStaff && (
                <Link
                  href="/painel"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-[14px] bg-[#E5F4F6] text-[#071B2B] font-semibold text-[15px]"
                >
                  Painel do estabelecimento
                </Link>
              )}
              <Link
                href="/conta"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-3 rounded-[14px] bg-[#B9E4E8] text-[#071B2B] font-semibold text-[15px]"
              >
                Minha conta ({user.name.split(" ")[0]})
              </Link>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                href="/entrar"
                onClick={() => setMobileOpen(false)}
                className="h-[46px] rounded-[14px] bg-[#FFFFFF] border border-[#167D8D] text-[#071B2B] font-semibold text-[15px] inline-flex items-center justify-center"
              >
                Entrar
              </Link>
              <Link
                href="/criar-conta"
                onClick={() => setMobileOpen(false)}
                className="h-[46px] rounded-[14px] bg-[#071B2B] text-[#EEEEEE] font-semibold text-[15px] inline-flex items-center justify-center"
              >
                Criar conta
              </Link>
            </div>
          )}
        </div>
      </Drawer>
    </>
  );
}
