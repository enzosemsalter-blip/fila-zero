"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Eye,
  FileText,
  LayoutGrid,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Scissors,
  Search,
  Star,
  Stethoscope,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { Badge, LiveDot, QueueAvatarRow } from "@/components/ui/Primitives";
import { BlurText } from "@/components/motion/BlurText";
import { CountUp } from "@/components/motion/CountUp";
import { DotGridBackground } from "@/components/motion/DotGridBackground";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { AnimatedList, AnimatedListItem } from "@/components/motion/AnimatedList";
import { InteractiveStepper } from "@/components/motion/InteractiveStepper";
import { Drawer } from "@/components/material/Drawer";
import { useToast } from "@/components/material/ToastProvider";
import {
  calculateDistanceKm,
  estimateTravelMinutes,
  formatDistanceKm,
  getEstablishmentCoords,
  type GeoPoint,
} from "@/lib/geo";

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
type GeoStatus = "idle" | "loading" | "active" | "denied" | "unsupported";

interface EnrichedExplorerEstablishment extends ExplorerEstablishment {
  distanceKm: number;
  displayDistance: string;
  travelMinutes: number | null;
}

function parseDistanceKm(label: string): number {
  const num = parseFloat(label.replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(num) ? num : 999;
}

function CategoryIcon({ slug, active }: { slug: string; active: boolean }) {
  const cls = `size-3.5 shrink-0 ${active ? "text-[#B9E4E8]" : "text-[#167D8D]"}`;
  if (slug === "saude") return <Stethoscope className={cls} />;
  if (slug === "beleza") return <Scissors className={cls} />;
  if (slug === "alimentacao") return <UtensilsCrossed className={cls} />;
  if (slug === "servicos") return <FileText className={cls} />;
  return <LayoutGrid className={cls} />;
}

export function InteractiveExplorer({
  initialPlaces,
  categories,
  cities,
  initialCategory = "todas",
  initialCity = "Todas",
  initialQuery = "",
}: {
  initialPlaces: ExplorerEstablishment[];
  categories: ExplorerCategory[];
  cities: string[];
  initialCategory?: string;
  initialCity?: string;
  initialQuery?: string;
}) {
  const { toast } = useToast();
  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortKey>("wait");
  const [userCoords, setUserCoords] = useState<GeoPoint | null>(null);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("idle");
  const [peekPlace, setPeekPlace] =
    useState<EnrichedExplorerEstablishment | null>(null);

  function requestGeolocation() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoStatus("unsupported");
      toast({
        title: "Geolocalização indisponível",
        description: "Seu navegador não oferece suporte à localização automática.",
        variant: "warning",
      });
      return;
    }

    setGeoStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGeoStatus("active");
        setCity("Todas");
        setSortBy("distance");
        toast({
          title: "Localização ativada!",
          description: "Exibindo as filas mais próximas da sua posição atual.",
          variant: "success",
        });
      },
      () => {
        setGeoStatus("denied");
        toast({
          title: "Permissão de localização não concedida",
          description:
            "Libere a localização no navegador ou selecione uma cidade manualmente.",
          variant: "warning",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function clearGeolocation() {
    setUserCoords(null);
    setGeoStatus("idle");
  }

  const enrichedPlaces = useMemo<EnrichedExplorerEstablishment[]>(() => {
    return initialPlaces.map((p) => {
      const coords = userCoords ? getEstablishmentCoords(p.slug) : null;
      if (userCoords && coords) {
        const km = calculateDistanceKm(userCoords, coords);
        return {
          ...p,
          distanceKm: km,
          displayDistance: formatDistanceKm(km),
          travelMinutes: estimateTravelMinutes(km),
        };
      }
      return {
        ...p,
        distanceKm: parseDistanceKm(p.distanceLabel),
        displayDistance: p.distanceLabel,
        travelMinutes: null,
      };
    });
  }, [initialPlaces, userCoords]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = enrichedPlaces.filter((p) => {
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
        return a.distanceKm - b.distanceKm;
      }
      return a.estimatedWait - b.estimatedWait;
    });
  }, [enrichedPlaces, query, city, category, sortBy]);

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
      {/* Hero editorial (Apple) + Cápsula flutuante de busca (Airbnb) */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.08)] p-7 md:p-11 shadow-card">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-[340px] rounded-full bg-[#B9E4E8]/35 blur-3xl"
        />
        <DotGridBackground variant="light" />

        <div className="relative z-10 flex flex-col gap-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 h-[30px] px-3.5 rounded-full bg-[#E5F4F6] border border-[rgba(22,125,141,0.18)] text-[12px] font-bold text-[#071B2B]">
                  <LiveDot />
                  <CountUp value={totalOpen} /> locais abertos ·{" "}
                  <CountUp value={totalWaiting} /> na fila agora
                </span>
              </div>

              <BlurText
                text="Seu tempo vale mais."
                as="h1"
                className="text-[38px] md:text-[54px] font-bold text-[#071B2B] leading-[1.04] tracking-[-0.035em]"
              />

              <p className="text-[17px] md:text-[20px] text-[rgba(7,27,43,0.68)] max-w-[540px] leading-relaxed">
                Veja a espera ao vivo e garanta sua senha antes mesmo de sair de casa.
              </p>
            </div>

            <div className="rounded-[20px] bg-[#E5F4F6]/90 px-[20px] py-[16px] flex flex-col gap-[6px] shrink-0 border border-[rgba(22,125,141,0.22)]">
              <div className="flex items-center gap-[8px]">
                <LiveDot />
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#116674]">
                  Tempo real
                </span>
              </div>
              <p className="text-[15px] text-[#071B2B] font-semibold">
                Mais leve esperar sabendo.
              </p>
            </div>
          </div>

          {/* Cápsula flutuante unificada de busca */}
          <form
            action="/buscar"
            method="GET"
            className="rounded-[24px] md:rounded-full bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] shadow-pill p-2 md:pl-6 md:pr-2 md:py-2 flex flex-col md:flex-row md:items-center gap-2 md:gap-0 md:divide-x md:divide-[rgba(7,27,43,0.08)] focus-within:border-[#167D8D]/70 focus-within:ring-4 focus-within:ring-[#167D8D]/10 transition-all"
          >
            <div className="flex-1 flex flex-col justify-center px-3 py-1.5 md:py-0.5 md:pr-4 min-w-0">
              <input type="hidden" name="categoria" value={category} />
              <label
                htmlFor="q"
                className="text-[11px] font-bold uppercase tracking-wider text-[rgba(7,27,43,0.55)]"
              >
                O quê
              </label>
              <div className="flex items-center gap-2.5 mt-0.5">
                <Search className="size-4 text-[#167D8D] shrink-0" />
                <input
                  id="q"
                  name="q"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Clínica, corte, retorno, bairro…"
                  className="w-full bg-transparent text-[15px] font-medium text-[#071B2B] placeholder:text-[rgba(7,27,43,0.45)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-[12px] font-semibold text-[rgba(7,27,43,0.65)] hover:text-[#071B2B] shrink-0"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>

            <div className="md:w-[270px] flex flex-col justify-center px-3 py-1.5 md:py-0.5 md:px-5">
              <input type="hidden" name="cidade" value={city} />
              <label
                htmlFor="cidade"
                className="text-[11px] font-bold uppercase tracking-wider text-[rgba(7,27,43,0.55)]"
              >
                Onde
              </label>
              <div className="flex items-center gap-2 mt-0.5">
                <MapPin className="size-4 text-[#167D8D] shrink-0" />
                <select
                  id="cidade"
                  value={geoStatus === "active" && city === "Todas" ? "__geo__" : city}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "__geo__") {
                      requestGeolocation();
                      return;
                    }
                    setCity(val);
                  }}
                  className="w-full min-w-0 bg-transparent text-[14px] font-semibold text-[#071B2B] focus:outline-none cursor-pointer"
                >
                  <option value="Todas">Todas as cidades</option>
                  <option value="__geo__">
                    {geoStatus === "active"
                      ? "Perto de mim (GPS ativo)"
                      : "Perto de mim (usar GPS)"}
                  </option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={
                    geoStatus === "active" ? clearGeolocation : requestGeolocation
                  }
                  disabled={geoStatus === "loading"}
                  title={
                    geoStatus === "active"
                      ? "Desativar localização atual"
                      : "Usar minha localização (GPS)"
                  }
                  aria-label={
                    geoStatus === "active"
                      ? "Desativar localização atual"
                      : "Usar minha localização atual"
                  }
                  className={`inline-flex items-center justify-center size-8 rounded-full border transition-all shrink-0 ${
                    geoStatus === "active"
                      ? "bg-[#167D8D] border-[#167D8D] text-[#FFFFFF] shadow-sm"
                      : "bg-[#F5F7F8] border-[rgba(7,27,43,0.12)] text-[#167D8D] hover:bg-[#E5F4F6] hover:border-[#167D8D]"
                  }`}
                >
                  {geoStatus === "loading" ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : geoStatus === "active" ? (
                    <X className="size-3.5" />
                  ) : (
                    <LocateFixed className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="md:pl-3 pt-1 md:pt-0 shrink-0">
              <MagneticButton
                type="submit"
                className="w-full md:w-auto h-[48px] px-6 rounded-full"
              >
                <span>Buscar filas</span>
                <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </MagneticButton>
            </div>
          </form>

          {/* Ação rápida de geolocalização */}
          <div className="flex flex-wrap items-center gap-3 -mt-2">
            {geoStatus === "active" ? (
              <div className="inline-flex items-center gap-2.5 h-[34px] px-3.5 rounded-full bg-[#E5F4F6] border border-[#167D8D]/40 text-[12px] font-semibold text-[#071B2B] w-fit">
                <Navigation className="size-3.5 text-[#167D8D] shrink-0" />
                <span>Ordenado pela sua localização atual</span>
                <button
                  type="button"
                  onClick={clearGeolocation}
                  className="text-[#167D8D] hover:text-[#071B2B] underline underline-offset-2 font-bold"
                >
                  Limpar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={requestGeolocation}
                disabled={geoStatus === "loading"}
                className="inline-flex items-center gap-2 h-[34px] px-3.5 rounded-full bg-[#F5F7F8] hover:bg-[#E5F4F6] border border-[rgba(7,27,43,0.10)] hover:border-[#167D8D]/60 text-[12px] font-semibold text-[#071B2B] transition-all w-fit disabled:opacity-60"
              >
                {geoStatus === "loading" ? (
                  <Loader2 className="size-3.5 animate-spin text-[#167D8D] shrink-0" />
                ) : (
                  <LocateFixed className="size-3.5 text-[#167D8D] shrink-0" />
                )}
                <span>
                  {geoStatus === "loading"
                    ? "Obtendo sua localização..."
                    : "Usar minha localização para ver a fila mais perto"}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Explorar por categoria com ícones + Ordenação 1-clique */}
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
                    className={`relative h-[38px] px-4 rounded-full text-[13px] font-semibold transition-colors ${
                      active
                        ? "text-[#FFFFFF]"
                        : "bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] text-[#071B2B] hover:border-[#167D8D]/50 hover:bg-[#E5F4F6]/60 shadow-sm"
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
                        className="absolute inset-0 rounded-full bg-[#071B2B] z-0"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <CategoryIcon slug={cat.slug} active={active} />
                      <span>{cat.name}</span>
                    </span>
                  </motion.button>
                );
              }
            )}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FFFFFF] border border-[rgba(7,27,43,0.10)] shadow-sm">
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
                  onClick={() => {
                    setSortBy(opt.id);
                    if (
                      opt.id === "distance" &&
                      !userCoords &&
                      geoStatus === "idle"
                    ) {
                      requestGeolocation();
                    }
                  }}
                  className={`relative h-[30px] px-3 rounded-full text-[12px] font-semibold transition-colors ${
                    selected
                      ? "text-[#071B2B]"
                      : "text-[rgba(7,27,43,0.62)] hover:text-[#071B2B]"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="home-sort-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[#E5F4F6] border border-[#167D8D]/25 z-0"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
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
                      ? geoStatus === "active"
                        ? "MAIS PERTO DE VOCÊ"
                        : "MAIS PERTO"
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
                  <p className="text-[15px] text-[rgba(7,27,43,0.68)] tabular-nums">
                    {featured.specialty} · {featured.neighborhood} ·{" "}
                    <span className="font-semibold text-[#071B2B]">
                      {featured.displayDistance}
                    </span>
                    {featured.travelMinutes !== null
                      ? ` · ~${featured.travelMinutes} min de trajeto`
                      : ""}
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
                    <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1 tabular-nums">
                      {place.specialty} · {place.neighborhood} ·{" "}
                      <span className="font-semibold text-[#071B2B]">
                        {place.displayDistance}
                      </span>
                      {place.travelMinutes !== null
                        ? ` · ~${place.travelMinutes} min`
                        : ""}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#071B2B] mt-2">
                      <Star className="size-3.5 fill-[#167D8D] text-[#167D8D]" />
                      {place.rating.toFixed(1).replace(".", ",")} ({place.reviewCount})
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 pt-3 border-t border-[rgba(7,27,43,0.08)]">
                    <div className="flex items-center justify-between gap-2 min-h-[32px]">
                      <QueueAvatarRow
                        count={place.waitingCount}
                        maxShow={3}
                        numbered={false}
                        size="sm"
                      />
                      <p className="text-[13px] font-bold text-[#071B2B] tabular-nums whitespace-nowrap">
                        {place.waitingCount > 0
                          ? `${place.waitingCount} na fila · `
                          : ""}
                        <span className="text-[#167D8D]">
                          ~{place.estimatedWait} min
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPeekPlace(place)}
                        title="Espiar fila sem sair da página"
                        className="h-[40px] px-3 rounded-[12px] bg-[#F5F7F8] hover:bg-[#E5F4F6] text-[13px] font-semibold text-[#071B2B] inline-flex items-center justify-center gap-1.5 transition-colors"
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

            <div className="flex items-center gap-2 text-[14px] text-[rgba(7,27,43,0.72)] tabular-nums">
              <MapPin className="size-4 text-[#167D8D] shrink-0" />
              <span>
                {peekPlace.address} · {peekPlace.neighborhood} ·{" "}
                <strong className="text-[#071B2B]">
                  {peekPlace.displayDistance}
                </strong>
                {peekPlace.travelMinutes !== null
                  ? ` (~${peekPlace.travelMinutes} min de trajeto)`
                  : ""}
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
