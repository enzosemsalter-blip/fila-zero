import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { JoinQueueForm } from "@/components/fila/JoinQueueForm";
import { getSessionUser } from "@/lib/auth/session";
import { canJoinQueue } from "@/lib/queue/rules";
import { getEstablishmentBySlug } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function EntrarNaFilaPage({
  params,
}: {
  params: Promise<{ slug: string; serviceId: string }>;
}) {
  const { slug, serviceId } = await params;
  const [user, place] = await Promise.all([
    getSessionUser(),
    getEstablishmentBySlug(slug),
  ]);

  if (!place) notFound();

  const service = place.services.find((s) => s.id === Number(serviceId));
  if (!service) notFound();

  const check = canJoinQueue({
    isOpen: place.isOpen,
    queueStatus: place.queue.status,
    waitingCount: place.queue.waitingCount,
    maxSize: place.queue.maxSize,
  });

  if (!check.ok) {
    return (
      <>
        <Navbar user={user} activePath="/buscar" />
        <main className="w-full max-w-[760px] mx-auto px-4 py-10">
          <Card tone="base" className="flex flex-col gap-4">
            <Badge className="w-fit">DISPONIBILIDADE</Badge>
            <h1 className="text-[30px] font-bold text-[#071B2B]">
              Fila indisponível
            </h1>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              Este estabelecimento fechou a fila ou atingiu o limite de pessoas.
            </p>
            <Link
              href={`/lugar/${place.slug}`}
              className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold w-fit mt-2"
            >
              Voltar ao serviço
            </Link>
          </Card>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar user={user} activePath="/buscar" />

      <main className="w-full max-w-[760px] mx-auto px-4 py-10">
        <div className="flex items-center gap-2 text-[14px] text-[rgba(7,27,43,0.68)] mb-6">
          <Link href="/" className="font-semibold text-[#071B2B] hover:underline">
            Início
          </Link>
          <span>/</span>
          <Link
            href={`/lugar/${place.slug}`}
            className="font-semibold text-[#071B2B] hover:underline"
          >
            {place.name}
          </Link>
          <span>/</span>
          <span>Entrada na fila</span>
        </div>

        <Card tone="panel" className="flex flex-col gap-4">
          <Badge className="w-fit">ENTRADA NA FILA</Badge>
          <h1 className="text-[30px] md:text-[34px] font-bold text-[#071B2B]">
            {service.isReturn ? "Entrar na fila de retorno?" : "Entrar na fila?"}
          </h1>
          <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
            Confira o serviço antes de confirmar sua vaga.
          </p>

          <div className="rounded-[18px] bg-[#EEEEEE] border border-[rgba(7,27,43,0.23)] p-4 flex flex-col gap-1">
            <p className="text-[16px] font-bold text-[#071B2B]">
              {place.name} · {service.name}
            </p>
            <p className="text-[14px] text-[rgba(7,27,43,0.68)]">
              {service.isReturn
                ? "Sua posição e o tempo estimado aparecem após a confirmação."
                : `${place.queue.waitingCount} ${
                    place.queue.waitingCount === 1 ? "pessoa" : "pessoas"
                  } na fila · Aproximadamente ${place.queue.estimatedWait} min`}
            </p>
          </div>

          <JoinQueueForm
            slug={place.slug}
            serviceId={service.id}
            defaultName={user?.name ?? ""}
          />
        </Card>
      </main>

      <Footer />
    </>
  );
}
