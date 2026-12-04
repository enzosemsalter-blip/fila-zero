"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Eye, MapPin, Search, Star } from "lucide-react";
import { Badge, LiveDot, QueueAvatarRow } from "@/components/ui/Primitives";
import { BlurText } from "@/components/motion/BlurText";
import { CountUp } from "@/components/motion/CountUp";
import { DotGridBackground } from "@/components/motion/DotGridBackground";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { AnimatedList, AnimatedListItem } from "@/components/motion/AnimatedList";
import { InteractiveStepper } from "@/components/motion/InteractiveStepper";
import { Drawer } from "@/components/material/Drawer";

export interface ExplorerService {
  id: number;
  name: string;
  description: string;
  avgMinutes: number;
  isReturn: boolean;
}

export interface ExplorerEstablishment {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  specialty: string;
  address: string;
  neighborhood: string;
  city: string;
  distanceLabel: string;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  category: { id: number; name: string; slug: string };
  queueStatus: "OPEN" | "PAUSED";
  waitingCount: number;
  estimatedWait: number;
  avgMinutes: number;
  services: ExplorerService[];
}

export interface ExplorerCategory {
  id: number;
  name: string;
  slug: string;
}

type SortKey = "wait" | "rating" | "distance";

function parseDistanceKm(label: string): number {
  const num = parseFloat(label.replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(num) ? num : 999;
}

export function InteractiveExplorer({
  initialPlaces,
  categories,
  cities,
  initialCategory = "todas",
  initialCity = "São Paulo, SP",
  initialQuery = "",
}: {
  initialPlaces: ExplorerEstablishment[];
  categories: ExplorerCategory[];
  cities: string[];
  initialCategory?: string;
  initialCity?: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortKey>("wait");
  const [peekPlace, setPeekPlace] = useState<ExplorerEstablishment | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialPlaces.filter((p) => {
      if (city && city !== "Todas" && p.city !== city) return false;
      if (category && category !== "todas" && p.category.slug !== category) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.specialty.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.services.some((s) => s.name.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (a.queueStatus === "OPEN" && b.queueStatus !== "OPEN") return -1;
      if (a.queueStatus !== "OPEN" && b.queueStatus === "OPEN") return 1;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "distance") {
        return parseDistanceKm(a.distanceLabel) - parseDistanceKm(b.distanceLabel);
      }
      return a.estimatedWait - b.estimatedWait;
    });
  }, [initialPlaces, query, city, category, sortBy]);

  const featured =
    filtered.find((p) => p.queueStatus === "OPEN") ?? filtered[0] ?? null;
  const others = filtered.filter((p) => p.id !== featured?.id);

  const totalOpen = useMemo(
    () => initialPlaces.filter((p) => p.queueStatus === "OPEN" && p.isOpen).length,
    [initialPlaces]
  );
  const totalWaiting = useMemo(
    () => initialPlaces.reduce((sum, p) => sum + p.waitingCount, 0),
    [initialPlaces]
  );

  return (
    <div className="flex flex-col gap-[28px]">
      {/* Hero com DotGridBackground interativo e BlurText */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] p-6 md:p-9 shadow-card">
        <DotGridBackground variant="light" />

        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 h-[30px] px-3 rounded-full bg-[#E5F4F6] text-[12px] font-bold text-[#071B2B]">
                  <LiveDot />
                  <CountUp value={totalOpen} /> locais abertos ·{" "}
                  <CountUp value={totalWaiting} /> na fila agora
                </span>
              </div>

              <BlurText
                text="Seu tempo vale mais."
                as="h1"
                className="text-[34px] md:text-[48px] font-bold text-[#071B2B] leading-[1.08] tracking-[-0.025em]"
              />

              <p className="text-[18px] md:text-[21px] text-[rgba(7,27,43,0.68)]">
                Veja a fila antes de sair de casa.
              </p>
            </div>

            <div className="bg-[#B9E4E8] rounded-[20px] px-[20px] py-[18px] flex flex-col gap-[8px] shrink-0 border border-[rgba(22,125,141,0.28)]">
              <div className="flex items-center gap-[8px]">
                <LiveDot />
                <span className="text-[12px] font-bold text-[#071B2B] tracking-wide">
                  ATUALIZADO AO VIVO
                </span>
              </div>
              <p className="text-[16px] text-[rgba(7,27,43,0.76)] font-medium">
                Mais leve esperar sabendo.
              </p>
            </div>
          </div>

          {/* Barra de busca */}
          <form
            action="/buscar"
            method="GET"
            className="grid grid-cols-1 md:grid-cols-12 gap-[16px] items-end"
          >
            <input type="hidden" name="categoria" value={category} />
            <div className="md:col-span-7 flex flex-col gap-[8px]">
              <label
                htmlFor="q"
                className="text-[14px] font-semibold text-[rgba(7,27,43,0.72)]"
              >
                O que você precisa resolver?
              </label>
              <div className="h-[56px] rounded-[16px] bg-[#F2F4F5] border border-[#167D8D]/60 focus-within:border-[#167D8D] focus-within:bg-[#FFFFFF] focus-within:ring-2 focus-within:ring-[#167D8D]/20 px-[16px] flex items-center gap-[12px] transition-all">
                <Search className="size-5 text-[#167D8D] shrink-0" />
                <input
                  id="q"
                  name="q"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar serviço ou lugar (ex.: Clínica, Barbearia, Retorno)"
                  className="w-full bg-transparent text-[16px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.56)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-[12px] font-semibold text-[rgba(7,27,43,0.65)] hover:text-[#071B2B]"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3 flex flex-col gap-[8px]">
              <label
                htmlFor="cidade"
                className="text-[12px] font-bold text-[rgba(7,27,43,0.68)]"
              >
                PERTO DE VOCÊ
              </label>
              <select
                id="cidade"
                name="cidade"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-[56px] rounded-[16px] bg-[#F2F4F5] border border-[#167D8D]/60 focus:border-[#167D8D] focus:bg-[#FFFFFF] px-[16px] text-[15px] font-semibold text-[#071B2B] focus:outline-none transition-colors"
              >
                <option value="Todas">Todas as cidades</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <MagneticButton type="submit" className="w-full h-[56px] px-4">
                <span>Buscar filas</span>
                <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </MagneticButton>
            </div>
          </form>
        </div>
      </section>

      {/* Explorar por categoria + Ordenação 1-clique */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[19px] font-semibold text-[#071B2B]">
            Explorar por categoria
          </h2>
          <span className="text-[13px] font-semibold text-[rgba(7,27,43,0.60)] tabular-nums">
            ({filtered.length}{" "}
            {filtered.length === 1 ? "resultado" : "resultados"})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-between lg:justify-end">
          <div className="flex flex-wrap gap-[8px]">
            {[{ id: 0, name: "Todas", slug: "todas" }, ...categories].map(
              (cat) => {
                const active = category === cat.slug;
                return (
                  <motion.button
                    key={cat.slug}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setCategory(cat.slug)}
                    className={`relative h-[36px] px-[16px] rounded-[18px] text-[13px] font-semibold transition-colors ${
                      active
                        ? "text-[#EEEEEE]"
                        : "bg-[#E5F4F6] text-[#071B2B] hover:bg-[#B9E4E8]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="home-category-pill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-[18px] bg-[#071B2B] -z-10"
                      />
                    )}
                    {cat.name}
                  </motion.button>
                );
              }
            )}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-[14px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] shadow-sm">
            {[
              { id: "wait" as const, label: "Menor espera" },
              { id: "rating" as const, label: "Melhor avaliados" },
              { id: "distance" as const, label: "Mais perto" },
            ].map((opt) => {
              const selected = sortBy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`h-[30px] px-3 rounded-[10px] text-[12px] font-semibold transition-colors ${
                    selected
                      ? "bg-[#E5F4F6] text-[#071B2B]"
                      : "text-[rgba(7,27,43,0.65)] hover:text-[#071B2B]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Destaque + InteractiveStepper */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-[28px] items-stretch">
        <div className="lg:col-span-5">
          {featured ? (
            <SpotlightCard
              tone="soft"
              className="h-full flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-[14px]">
                <div className="flex items-center justify-between gap-2">
                  <Badge>
                    {sortBy === "rating"
                      ? "MELHOR AVALIADO"
                      : sortBy === "distance"
                      ? "MAIS PERTO"
                      : "MENOR ESPERA"}
                  </Badge>
                  <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#071B2B]">
                    {featured.queueStatus === "OPEN" && featured.isOpen ? (
                      <>
                        <LiveDot />
                        Aberto agora
                      </>
                    ) : (
                      "Fila pausada"
                    )}
                  </span>
                </div>

                <div>
                  <Link
                    href={`/lugar/${featured.slug}`}
                    className="text-[24px] font-bold text-[#071B2B] hover:text-[#167D8D] transition-colors inline-block"
                  >
                    {featured.name}
                  </Link>
                  <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
                    {featured.specialty} · {featured.neighborhood} ·{" "}
                    {featured.distanceLabel}
                  </p>
                </div>

                <div className="flex items-center gap-12">
                  <div>
                    <p className="text-[24px] font-bold text-[#167D8D]">
                      <CountUp value={featured.estimatedWait} suffix=" min" />
                    </p>
                    <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
                      espera estimada
                    </p>
                  </div>
                  <div>
                    <p className="text-[18px] font-semibold text-[#071B2B] tabular-nums">
                      <CountUp value={featured.waitingCount} />{" "}
                      {featured.waitingCount === 1 ? "pessoa" : "pessoas"}
                    </p>
                    <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
                      na fila agora
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <QueueAvatarRow count={featured.waitingCount} maxShow={4} />
                  <button
                    type="button"
                    onClick={() => setPeekPlace(featured)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#071B2B] hover:text-[#167D8D] transition-colors whitespace-nowrap"
                  >
                    <Eye className="size-4" />
                    Espiar fila
                  </button>
                </div>
              </div>

              <div className="pt-4">
                <MagneticButton
                  href={`/lugar/${featured.slug}`}
                  className="h-[52px] w-full sm:w-[230px] px-6"
                >
                  <span>Ver fila e serviços</span>
                  <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </MagneticButton>
              </div>
            </SpotlightCard>
          ) : (
            <SpotlightCard
              tone="white"
              className="h-full flex flex-col justify-center gap-4"
            >
              <Badge className="w-fit">BUSCA</Badge>
              <h3 className="text-[22px] font-bold text-[#071B2B]">
                Nenhum lugar encontrado
              </h3>
              <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                Tente limpar o filtro de busca ou selecionar &quot;Todas as cidades&quot;.
              </p>
              <MagneticButton
                variant="secondary"
                onClick={() => {
                  setQuery("");
                  setCategory("todas");
                  setCity("Todas");
                }}
                className="h-[46px] px-5 w-fit"
              >
                Mostrar todos os lugares
              </MagneticButton>
            </SpotlightCard>
          )}
        </div>

        <div className="lg:col-span-7">
          <InteractiveStepper className="h-full" />
        </div>
      </section>

      {/* Outros estabelecimentos com AnimatedList + hover lift + Drawer Espiar fila */}
      {others.length > 0 && (
        <section className="flex flex-col gap-4 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-bold text-[#071B2B]">
              Outros lugares disponíveis
            </h2>
            <Link
              href="/buscar?cidade=Todas"
              className="group inline-flex items-center gap-1 text-[14px] font-semibold text-[#167D8D] hover:underline"
            >
              <span>Ver todos</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <AnimatedList className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {others.map((place, index) => (
              <AnimatedListItem key={place.id} itemKey={place.id} index={index}>
                <SpotlightCard
                  tone="white"
                  className="h-full flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge>{place.category.name}</Badge>
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[rgba(7,27,43,0.72)]">
                        {place.queueStatus === "OPEN" && place.isOpen ? (
                          <>
                            <LiveDot /> Aberto agora
                          </>
                        ) : (
                          "Fila pausada"
                        )}
                      </span>
                    </div>

                    <Link
                      href={`/lugar/${place.slug}`}
                      className="text-[20px] font-bold text-[#071B2B] hover:text-[#167D8D] transition-colors inline-block"
                    >
                      {place.name}
                    </Link>
                    <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
                      {place.specialty} · {place.neighborhood} ·{" "}
                      {place.distanceLabel}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#071B2B] mt-2">
                      <Star className="size-3.5 fill-[#167D8D] text-[#167D8D]" />
                      {place.rating.toFixed(1).replace(".", ",")} ({place.reviewCount})
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[rgba(7,27,43,0.08)]">
                    <div>
                      <p className="text-[16px] font-bold text-[#071B2B] tabular-nums">
                        {place.waitingCount}{" "}
                        {place.waitingCount === 1 ? "pessoa" : "pessoas"}
                      </p>
                      <p className="text-[12px] text-[rgba(7,27,43,0.68)] tabular-nums">
                        ~{place.estimatedWait} min de espera
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPeekPlace(place)}
                        title="Espiar fila sem sair da página"
                        className="h-[40px] px-3 rounded-[12px] bg-[#F2F4F5] hover:bg-[#E5F4F6] text-[13px] font-semibold text-[#071B2B] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Eye className="size-3.5 text-[#167D8D]" />
                        Espiar
                      </button>
                      <Link
                        href={`/lugar/${place.slug}`}
                        className="group inline-flex items-center justify-center gap-1 h-[40px] px-3.5 rounded-[12px] bg-[#FFFFFF] border border-[#167D8D] text-[13px] font-semibold text-[#071B2B] hover:bg-[#B9E4E8] transition-colors"
                      >
                        <span>Ver fila</span>
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </SpotlightCard>
              </AnimatedListItem>
            ))}
          </AnimatedList>
        </section>
      )}

      {/* Drawer rápido "Espiar fila" */}
      <Drawer
        open={Boolean(peekPlace)}
        onClose={() => setPeekPlace(null)}
        title={peekPlace?.name ?? ""}
        subtitle={
          peekPlace
            ? `${peekPlace.specialty} · ${peekPlace.neighborhood} · ${peekPlace.city}`
            : undefined
        }
      >
        {peekPlace && (
          <div className="flex flex-col gap-5">
            <div className="rounded-[20px] bg-[#E5F4F6] border border-[rgba(22,125,141,0.35)] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[12px] font-bold text-[#071B2B]">
                  <LiveDot /> FILA AGORA
                </span>
                <Badge>
                  {peekPlace.queueStatus === "OPEN" && peekPlace.isOpen
                    ? "Aberta"
                    : "Pausada"}
                </Badge>
              </div>
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-[36px] font-bold text-[#071B2B] tabular-nums leading-none">
                    {peekPlace.waitingCount}
                  </p>
                  <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-1">
                    aguardando
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[36px] font-bold text-[#167D8D] tabular-nums leading-none">
                    ~{peekPlace.estimatedWait}
                  </p>
                  <p className="text-[13px] text-[rgba(7,27,43,0.68)] mt-1">
                    minutos estimados
                  </p>
                </div>
              </div>
              <QueueAvatarRow count={peekPlace.waitingCount} maxShow={5} />
            </div>

            <div className="flex items-center gap-2 text-[14px] text-[rgba(7,27,43,0.72)]">
              <MapPin className="size-4 text-[#167D8D] shrink-0" />
              <span>
                {peekPlace.address} · {peekPlace.neighborhood}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-[13px] font-bold uppercase tracking-wide text-[rgba(7,27,43,0.60)]">
                Atendimentos disponíveis
              </p>
              {peekPlace.services.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-[18px] bg-[#F2F4F5] border border-[rgba(7,27,43,0.10)] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[15px] text-[#071B2B]">
                      {srv.name}
                    </p>
                    <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
                      {srv.description} · ~{srv.avgMinutes} min
                    </p>
                  </div>
                  <MagneticButton
                    href={`/lugar/${peekPlace.slug}/entrar/${srv.id}`}
                    className="h-[40px] px-4 text-[13px] shrink-0"
                  >
                    Entrar →
                  </MagneticButton>
                </div>
              ))}
            </div>

            <MagneticButton
              href={`/lugar/${peekPlace.slug}`}
              variant="secondary"
              className="h-[48px] w-full"
            >
              Abrir página completa do local
            </MagneticButton>
          </div>
        )}
      </Drawer>
    </div>
  );
}
