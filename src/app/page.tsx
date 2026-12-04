import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card, LiveDot, QueueAvatarRow } from "@/components/ui/Primitives";
import { getSessionUser } from "@/lib/auth/session";
import {
  listCategories,
  listCities,
  searchEstablishments,
} from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; cidade?: string; q?: string }>;
}) {
  const { categoria = "todas", cidade = "São Paulo, SP", q = "" } =
    await searchParams;

  const [user, categories, cities, places] = await Promise.all([
    getSessionUser(),
    listCategories(),
    listCities(),
    searchEstablishments({ category: categoria, city: cidade, q }),
  ]);

  const featured = places.find((p) => p.queueStatus === "OPEN") ?? places[0];
  const others = places.filter((p) => p.id !== featured?.id);

  return (
    <>
      <Navbar user={user} activePath="/" />

      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-8 flex flex-col gap-[28px]">
        {/* Saudação */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-col gap-3">
            <h1 className="text-[34px] md:text-[46px] font-bold text-[#071B2B] leading-[1.1] tracking-[-0.02em]">
              Seu tempo vale mais.
            </h1>
            <p className="text-[18px] md:text-[22px] text-[rgba(7,27,43,0.68)]">
              Veja a fila antes de sair de casa.
            </p>
          </div>

          <div className="bg-[#B9E4E8] rounded-[18px] px-[20px] py-[18px] flex flex-col gap-[8px] shrink-0">
            <div className="flex items-center gap-[8px]">
              <LiveDot />
              <span className="text-[12px] font-bold text-[#071B2B] tracking-wide">
                ATUALIZADO AO VIVO
              </span>
            </div>
            <p className="text-[16px] text-[rgba(7,27,43,0.68)]">
              Mais leve esperar sabendo.
            </p>
          </div>
        </section>

        {/* Busca e localização */}
        <form
          action="/buscar"
          method="GET"
          className="grid grid-cols-1 md:grid-cols-12 gap-[18px] items-end"
        >
          <div className="md:col-span-7 flex flex-col gap-[8px]">
            <label
              htmlFor="q"
              className="text-[14px] font-semibold text-[rgba(7,27,43,0.68)]"
            >
              O que você precisa resolver?
            </label>
            <div className="h-[58px] rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] px-[18px] flex items-center gap-[12px]">
              <span className="text-[#167D8D] text-[22px] font-semibold">⌕</span>
              <input
                id="q"
                name="q"
                defaultValue={q}
                placeholder="Buscar serviço ou lugar"
                className="w-full bg-transparent text-[17px] text-[#071B2B] placeholder:text-[rgba(7,27,43,0.68)] focus:outline-none"
              />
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
              defaultValue={cidade}
              className="h-[58px] rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] px-[16px] text-[16px] font-semibold text-[#071B2B] focus:outline-none"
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
            <button
              type="submit"
              className="w-full h-[58px] rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold hover:opacity-95 transition-opacity whitespace-nowrap px-4"
            >
              Buscar filas →
            </button>
          </div>
        </form>

        {/* Explorar por categoria */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-[19px] font-semibold text-[#071B2B]">
            Explorar por categoria
          </h2>
          <div className="flex flex-wrap gap-[10px]">
            <Link
              href={`/?categoria=todas&cidade=${encodeURIComponent(cidade)}`}
              className={`inline-flex items-center justify-center h-[32px] px-[14px] rounded-[16px] text-[13px] font-semibold transition-colors ${
                categoria === "todas"
                  ? "bg-[#071B2B] text-[#EEEEEE]"
                  : "bg-[#B9E4E8] text-[#071B2B] hover:opacity-90"
              }`}
            >
              Todas
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/?categoria=${cat.slug}&cidade=${encodeURIComponent(cidade)}`}
                className={`inline-flex items-center justify-center h-[32px] px-[14px] rounded-[16px] text-[13px] font-semibold transition-colors ${
                  categoria === cat.slug
                    ? "bg-[#071B2B] text-[#EEEEEE]"
                    : "bg-[#B9E4E8] text-[#071B2B] hover:opacity-90"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Destaque e Como funciona */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-[28px] items-stretch">
          <div className="lg:col-span-5">
            {featured ? (
              <Card tone="soft" className="h-full flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-[14px]">
                  <div className="flex items-center justify-between gap-2">
                    <Badge>MENOR ESPERA</Badge>
                    <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#071B2B]">
                      {featured.queueStatus === "OPEN" && featured.isOpen ? (
                        <>
                          <span className="size-2 rounded-full bg-[#071B2B]" />
                          Aberto agora
                        </>
                      ) : (
                        "Fila pausada"
                      )}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[24px] font-bold text-[#071B2B]">
                      {featured.name}
                    </h3>
                    <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
                      {featured.specialty} · {featured.distanceLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-12">
                    <div>
                      <p className="text-[22px] font-bold text-[#071B2B]">
                        {featured.estimatedWait} min
                      </p>
                      <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
                        espera estimada
                      </p>
                    </div>
                    <div>
                      <p className="text-[18px] font-semibold text-[#071B2B]">
                        {featured.waitingCount}{" "}
                        {featured.waitingCount === 1 ? "pessoa" : "pessoas"}
                      </p>
                      <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
                        na fila agora
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <QueueAvatarRow count={featured.waitingCount} maxShow={4} />
                    <Link
                      href={`/lugar/${featured.slug}`}
                      className="text-[13px] font-semibold text-[#071B2B] hover:underline whitespace-nowrap"
                    >
                      + detalhes
                    </Link>
                  </div>
                </div>

                <Link
                  href={`/lugar/${featured.slug}`}
                  className="inline-flex items-center justify-center h-[52px] w-full sm:w-[220px] rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold hover:opacity-95"
                >
                  Ver fila e serviços →
                </Link>
              </Card>
            ) : (
              <Card tone="base" className="h-full flex flex-col justify-center gap-3">
                <h3 className="text-[20px] font-bold text-[#071B2B]">
                  Nenhum lugar nesta categoria
                </h3>
                <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                  Tente outra categoria ou selecione &quot;Todas as cidades&quot;.
                </p>
              </Card>
            )}
          </div>

          <div className="lg:col-span-7">
            <Card tone="card" className="h-full flex flex-col justify-between gap-5 p-[28px]">
              <div className="flex flex-col gap-3">
                <Badge className="w-fit">SEM COMPLICAÇÃO</Badge>
                <h3 className="text-[26px] md:text-[28px] font-bold text-[#071B2B]">
                  Entre na fila pelo celular.
                </h3>
                <p className="text-[16px] text-[rgba(7,27,43,0.68)] max-w-[440px]">
                  Acompanhe a fila em tempo real e saiba quando sua vez estiver chegando.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-2">
                <div className="flex flex-col items-start sm:items-center gap-2">
                  <Badge>01</Badge>
                  <p className="text-[14px] font-semibold text-[#071B2B]">
                    Escolha um lugar
                  </p>
                </div>
                <div className="flex flex-col items-start sm:items-center gap-2">
                  <Badge>02</Badge>
                  <p className="text-[14px] font-semibold text-[#071B2B]">
                    Entre na fila
                  </p>
                </div>
                <div className="flex flex-col items-start sm:items-center gap-2">
                  <Badge>03</Badge>
                  <p className="text-[14px] font-semibold text-[#071B2B]">
                    Acompanhe ao vivo
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-[10px]">
                <span className="text-[18px] font-bold text-[#071B2B]">✦</span>
                <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
                  Sem app para baixar. É só abrir e acompanhar.
                </p>
              </div>
            </Card>
          </div>
        </section>

        {/* Outros estabelecimentos disponíveis */}
        {others.length > 0 && (
          <section className="flex flex-col gap-4 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-bold text-[#071B2B]">
                Outros lugares disponíveis
              </h2>
              <Link
                href="/buscar?cidade=Todas"
                className="text-[14px] font-semibold text-[#167D8D] hover:underline"
              >
                Ver todos →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {others.map((place) => (
                <Card
                  key={place.id}
                  tone="base"
                  className="flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge>{place.category.name}</Badge>
                      <span className="text-[12px] font-semibold text-[rgba(7,27,43,0.68)]">
                        {place.queueStatus === "OPEN" && place.isOpen
                          ? "● Aberto agora"
                          : "Fila pausada"}
                      </span>
                    </div>
                    <h3 className="text-[20px] font-bold text-[#071B2B]">
                      {place.name}
                    </h3>
                    <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
                      {place.specialty} · {place.neighborhood} · {place.distanceLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[rgba(7,27,43,0.1)]">
                    <div>
                      <p className="text-[16px] font-bold text-[#071B2B]">
                        {place.waitingCount}{" "}
                        {place.waitingCount === 1 ? "pessoa" : "pessoas"}
                      </p>
                      <p className="text-[12px] text-[rgba(7,27,43,0.68)]">
                        ~{place.estimatedWait} min de espera
                      </p>
                    </div>
                    <Link
                      href={`/lugar/${place.slug}`}
                      className="inline-flex items-center justify-center h-[42px] px-4 rounded-[14px] bg-[#EEEEEE] border border-[#167D8D] text-[14px] font-semibold text-[#071B2B] hover:bg-[#B9E4E8] transition-colors"
                    >
                      Ver fila →
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
