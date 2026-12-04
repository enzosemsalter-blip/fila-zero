import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AjudaPage() {
  const user = await getSessionUser();

  return (
    <>
      <Navbar user={user} activePath="/ajuda" />
      <main className="w-full max-w-[900px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-6">
        <div>
          <Badge>AJUDA</Badge>
          <h1 className="text-[34px] font-bold text-[#071B2B] mt-3">
            Como podemos ajudar?
          </h1>
          <p className="text-[16px] text-[rgba(7,27,43,0.68)] mt-1">
            Encontre as respostas para as principais dúvidas sobre o atendimento.
          </p>
        </div>

        <Card tone="panel" className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-[#071B2B]">
            Acompanhar, compartilhar e sair
          </h2>
          <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
            Você pode acompanhar a espera pelo navegador. Para compartilhar sua posição ou liberar sua vaga, abra as opções da fila na tela Minha Fila.
          </p>
        </Card>

        <Card tone="base" className="flex flex-col gap-2">
          <h2 className="text-[20px] font-bold text-[#071B2B]">
            Preciso baixar um aplicativo?
          </h2>
          <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
            Não. O Fila Zero funciona direto pelo navegador no celular ou computador e atualiza sua posição automaticamente a cada 4 segundos.
          </p>
        </Card>

        <Link
          href="/"
          className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold w-fit"
        >
          Voltar ao início
        </Link>
      </main>
      <Footer />
    </>
  );
}
