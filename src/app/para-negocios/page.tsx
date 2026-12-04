import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ParaNegociosPage() {
  const user = await getSessionUser();

  return (
    <>
      <Navbar user={user} activePath="/para-negocios" />
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-8">
        <div className="max-w-[720px]">
          <Badge>PARA NEGÓCIOS</Badge>
          <h1 className="text-[36px] md:text-[42px] font-bold text-[#071B2B] mt-3 leading-tight">
            Fila mais clara para todo mundo.
          </h1>
          <p className="text-[17px] text-[rgba(7,27,43,0.68)] mt-2">
            Reduza a lotação na recepção. As pessoas acompanham a fila pelo celular e sua equipe chama a próxima com um clique.
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card tone="panel" className="flex flex-col gap-3">
            <h2 className="text-[22px] font-bold text-[#071B2B]">
              Painel da equipe em tempo real
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
              Veja quem chegou, quanto tempo está esperando, chame o próximo, registre ausências e adicione pessoas que chegaram presencialmente.
            </p>
          </Card>

          <Card tone="base" className="flex flex-col gap-3">
            <h2 className="text-[22px] font-bold text-[#071B2B]">
              Controle total da operação
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
              Pause novas entradas a qualquer momento sem perder quem já está na fila e ajuste o tempo médio por atendimento.
            </p>
          </Card>
        </section>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/painel/entrar"
            className="inline-flex items-center justify-center h-[52px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
          >
            Entrar no painel da equipe →
          </Link>
          <Link
            href="/painel/ajuda"
            className="inline-flex items-center justify-center h-[52px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold"
          >
            Ver credenciais de demonstração
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
