import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, LiveDot, QueueAvatarRow } from "@/components/ui/Primitives";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { CountUp } from "@/components/motion/CountUp";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { ReviewsSection } from "@/components/product/ReviewsSection";
import { getSessionUser } from "@/lib/auth/session";
import {
  getEstablishmentBySlug,
  listEstablishmentReviews,
} from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function EstabelecimentoDetalhesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, place, reviewsData] = await Promise.all([
    getSessionUser(),
    getEstablishmentBySlug(slug),
    listEstablishmentReviews(slug),
  ]);

  if (!place) {
    notFound();
  }

  const available = place.isOpen && place.queue.status === "OPEN";

  return (
    <>
      <Navbar user={user} activePath="/buscar" />

      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-7 flex flex-col gap-[28px]">
        <Link
          href="/buscar?cidade=Todas"
          className="text-[15px] font-semibold text-[#071B2B] hover:underline w-fit"
        >
          ← Voltar para lugares
        </Link>

        {/* Resumo do lugar + Resumo da espera */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <Badge className="w-fit">
              {available ? "● ABERTO AGORA" : "● FILA PAUSADA"}
            </Badge>
            <h1 className="text-[32px] md:text-[40px] font-bold text-[#071B2B] leading-[1.12]">
              {place.name}
            </h1>
            <p className="text-[18px] text-[rgba(7,27,43,0.68)]">
              {place.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-6 text-[15px] pt-1">
              <span className="text-[rgba(7,27,43,0.68)]">
                ⌖ {place.address} · {place.neighborhood}
              </span>
              <span className="font-semibold text-[#071B2B]">
                ★ {place.rating.toFixed(1).replace(".", ",")} ({place.reviewCount})
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <SpotlightCard tone="panel" className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <LiveDot />
                <span className="text-[12px] font-bold text-[#071B2B]">
                  FILA AGORA
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col items-center">
                  <CountUp
                    value={place.queue.waitingCount}
                    className="text-[42px] font-bold text-[#071B2B] leading-none"
                  />
                  <span className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
                    {place.queue.waitingCount === 1
                      ? "pessoa na fila"
                      : "pessoas na fila"}
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <CountUp
                    value={place.queue.estimatedWait}
                    prefix="~"
                    className="text-[42px] font-bold text-[#167D8D] leading-none"
                  />
                  <span className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
                    minutos
                  </span>
                </div>
              </div>

              <QueueAvatarRow count={place.queue.waitingCount} maxShow={5} />

              <p className="text-[13px] text-[rgba(7,27,43,0.68)]">
                Estimativa baseada no ritmo atual (~{place.queue.effectiveAvgMinutes} min por atendimento).
              </p>
            </SpotlightCard>
          </div>
        </section>

        {/* Serviços disponíveis + Lembrete */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div>
              <h2 className="text-[24px] font-bold text-[#071B2B]">
                Escolha um atendimento
              </h2>
              <p className="text-[15px] text-[rgba(7,27,43,0.68)] mt-1">
                Você pode acompanhar sua posição depois de entrar.
              </p>
            </div>

            {place.services.map((service, index) => (
              <SpotlightCard
                key={service.id}
                tone="white"
                className="p-[22px] flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-[18px] font-semibold text-[#071B2B]">
                      {service.name}
                    </h3>
                    <p className="text-[14px] text-[rgba(7,27,43,0.68)] mt-1">
                      {service.description}
                    </p>
                  </div>
                  <span className="text-[16px] font-semibold text-[#071B2B] whitespace-nowrap tabular-nums">
                    ~{service.avgMinutes} min
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[14px] font-semibold text-[#071B2B]">
                    {available
                      ? "✓ Disponível para entrar"
                      : "Fila temporariamente indisponível"}
                  </span>

                  <MagneticButton
                    href={`/lugar/${place.slug}/entrar/${service.id}`}
                    variant={index === 0 && available ? "primary" : "secondary"}
                    className="h-[50px] px-6"
                  >
                    Entrar na fila →
                  </MagneticButton>
                </div>
              </SpotlightCard>
            ))}
          </div>

          <div className="lg:col-span-5">
            <SpotlightCard tone="white" className="flex flex-col gap-3">
              <Badge className="w-fit">LEMBRETE</Badge>
              <h3 className="text-[22px] font-bold text-[#071B2B]">
                Chegue quando estiver perto.
              </h3>
              <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
                Acompanhe a fila e venha quando faltar pouca gente. Você pode sair da fila pelo site quando quiser.
              </p>
            </SpotlightCard>
          </div>
        </section>

        {/* Avaliações reais no SQLite */}
        <ReviewsSection
          slug={place.slug}
          initialRating={reviewsData?.rating ?? place.rating}
          initialCount={reviewsData?.reviewCount ?? place.reviewCount}
          initialReviews={reviewsData?.reviews ?? []}
          isLoggedIn={Boolean(user)}
        />
      </main>

      <Footer />
    </>
  );
}
