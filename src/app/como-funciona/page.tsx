import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ComoFuncionaPage() {
  const user = await getSessionUser();

  return (
    <>
      <Navbar user={user} activePath="/como-funciona" />
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-8">
        <div>
          <Badge>SEM COMPLICAÇÃO</Badge>
          <h1 className="text-[36px] md:text-[42px] font-bold text-[#071B2B] mt-3">
            Como funciona o Fila Zero
          </h1>
          <p className="text-[17px] text-[rgba(7,27,43,0.68)] mt-2 max-w-[680px]">
            Mais leve esperar sabendo. Você vê quantas pessoas estão na frente antes de sair de casa, entra pelo navegador e acompanha ao vivo.
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card tone="soft" className="flex flex-col gap-3">
            <Badge className="w-fit">01</Badge>
            <h2 className="text-[22px] font-bold text-[#071B2B]">
              Escolha um lugar
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              Busque por serviço, cidade ou categoria e compare o tempo estimado de espera em tempo real.
            </p>
          </Card>

          <Card tone="panel" className="flex flex-col gap-3">
            <Badge className="w-fit">02</Badge>
            <h2 className="text-[22px] font-bold text-[#071B2B]">
              Entre na fila
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              Confirme o atendimento desejado com seu nome — sem precisar baixar aplicativo.
            </p>
          </Card>

          <Card tone="card" className="flex flex-col gap-3">
            <Badge className="w-fit">03</Badge>
            <h2 className="text-[22px] font-bold text-[#071B2B]">
              Acompanhe ao vivo
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              Saiba quantas pessoas estão na sua frente, ative avisos do navegador e chegue quando restar 1 pessoa.
            </p>
          </Card>
        </section>

        <div>
          <Link
            href="/"
            className="inline-flex items-center justify-center h-[52px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Encontrar uma fila agora →
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
