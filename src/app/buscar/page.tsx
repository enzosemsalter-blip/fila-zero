import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge } from "@/components/ui/Primitives";
import { PageTransition } from "@/components/motion/PageTransition";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { CountUp } from "@/components/motion/CountUp";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { getSessionUser } from "@/lib/auth/session";
import {
  listCategories,
  listCities,
  searchEstablishments,
} from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function BuscarPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cidade?: string; categoria?: string }>;
}) {
  const { q = "", cidade = "Todas", categoria = "todas" } = await searchParams;
  const [user, categories, cities, results] = await Promise.all([
    getSessionUser(),
    listCategories(),
    listCities(),
    searchEstablishments({ q, city: cidade, category: categoria }),
  ]);

  return (
    <>
      <Navbar user={user} activePath="/buscar" />

      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-8">
        <PageTransition className="flex flex-col gap-6">
        <div className="flex items-center gap-2 text-[14px] text-[rgba(7,27,43,0.68)]">
          <Link href="/" className="font-semibold text-[#071B2B] hover:underline">
            Início
          </Link>
          <span>/</span>
          <span>Busca</span>
        </div>

        <form
          action="/buscar"
          method="GET"
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-5">
            <label className="block text-[13px] font-semibold text-[#071B2B] mb-1">
              Serviço ou estabelecimento
            </label>
            <input
              name="q"
              defaultValue={q}
              placeholder="Ex.: Clínica Horizonte, corte, retorno..."
              className="w-full h-[48px] px-4 rounded-[14px] bg-[#FFFFFF] border border-[#167D8D] text-[15px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.45)] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-[13px] font-semibold text-[#071B2B] mb-1">
              Cidade
            </label>
            <select
              name="cidade"
              defaultValue={cidade}
              className="w-full h-[48px] px-3 rounded-[14px] bg-[#FFFFFF] border border-[#167D8D] text-[15px] font-semibold text-[#071B2B] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
            >
              <option value="Todas">Todas</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-[13px] font-semibold text-[#071B2B] mb-1">
              Categoria
            </label>
            <select
              name="categoria"
              defaultValue={categoria}
              className="w-full h-[48px] px-3 rounded-[14px] bg-[#FFFFFF] border border-[#167D8D] text-[15px] font-semibold text-[#071B2B] focus:outline-none focus:ring-2 focus:ring-[#167D8D] transition-shadow"
            >
              <option value="todas">Todas</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <MagneticButton
              type="submit"
              variant="primary"
              className="w-full h-[48px] rounded-[14px] justify-center"
            >
              Buscar filas →
            </MagneticButton>
          </div>
        </form>

        {results.length > 0 ? (
          <>
            <div>
              <Badge>BUSCA</Badge>
              <h1 className="text-[32px] font-bold text-[#071B2B] mt-3">
                Filas encontradas
              </h1>
              <p className="text-[15px] text-[rgba(7,27,43,0.68)] mt-1">
                Confira a espera e escolha onde quer ser atendido.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {results.map((place) => (
                <SpotlightCard
                  key={place.id}
                  tone={place.queueStatus === "OPEN" ? "soft" : "white"}
                  className="flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge>{place.category.name}</Badge>
                      <span className="text-[13px] font-semibold text-[#071B2B]">
                        {place.queueStatus === "OPEN" && place.isOpen
                          ? "● Aberto agora"
                          : "Fila pausada"}
                      </span>
                    </div>
                    <h2 className="text-[22px] font-bold text-[#071B2B]">
                      {place.name}
                    </h2>
                    <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
                      {place.specialty} · {place.neighborhood} ·{" "}
                      <span className="tabular-nums font-semibold text-[#071B2B]">
                        {place.waitingCount}
                      </span>{" "}
                      {place.waitingCount === 1
                        ? "pessoa à frente"
                        : "pessoas à frente"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <CountUp
                      value={place.estimatedWait}
                      prefix="~"
                      suffix=" min"
                      className="text-[18px] font-bold text-[#167D8D]"
                    />
                    <MagneticButton
                      href={`/lugar/${place.slug}`}
                      className="h-[46px] px-5 text-[14px]"
                    >
                      Ver fila e serviços →
                    </MagneticButton>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </>
        ) : (
          <SpotlightCard
            tone="white"
            interactive={false}
            className="max-w-[560px] flex flex-col gap-4"
          >
            <Badge className="w-fit">BUSCA</Badge>
            <h1 className="text-[28px] font-bold text-[#071B2B]">
              Nenhuma fila encontrada
            </h1>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              Tente buscar outro serviço ou local.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <MagneticButton
                href="/buscar?cidade=Todas"
                className="h-[46px] px-5 text-[14px]"
              >
                Alterar busca
              </MagneticButton>
              <MagneticButton
                href="/"
                variant="secondary"
                className="h-[46px] px-5 text-[14px]"
              >
                Voltar ao início
              </MagneticButton>
            </div>
          </SpotlightCard>
        )}
        </PageTransition>
      </main>

      <Footer />
    </>
  );
}
