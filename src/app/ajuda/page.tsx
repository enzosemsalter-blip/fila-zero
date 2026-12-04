import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge } from "@/components/ui/Primitives";
import { Accordion } from "@/components/material/Accordion";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { BlurText } from "@/components/motion/BlurText";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const FAQ_ITEMS = [
  {
    id: "sem-app",
    question: "Preciso baixar um aplicativo para entrar na fila?",
    answer:
      "Não. O Fila Zero funciona direto pelo navegador no celular ou computador. Você escolhe o local, informa seu nome, recebe o código na hora e acompanha sua posição ao vivo.",
  },
  {
    id: "tempo-real",
    question: "De quanto em quanto tempo a minha posição é atualizada?",
    answer:
      "A tela Minha Fila consulta o servidor automaticamente a cada 4 segundos e calcula quantas pessoas estão na sua frente com base na ordem de entrada e no ritmo dos últimos atendimentos.",
  },
  {
    id: "compartilhar",
    question: "Como funciona o compartilhamento e a saída da fila?",
    answer:
      "Você pode gerar um link temporário em /f/[token] para um familiar acompanhar sua posição. O link expira automaticamente quando você é chamado ou sai da fila. Se desistir, basta confirmar em 'Sair da fila' para liberar sua vaga.",
  },
  {
    id: "avisos",
    question: "Como recebo avisos quando minha vez estiver chegando?",
    answer:
      "Na tela Minha Fila, você pode ativar o aviso sonoro suave e as notificações do navegador. Quando faltar 1 pessoa ou sua senha for chamada, o alerta dispara na hora.",
  },
  {
    id: "presencial",
    question: "E se alguém chegar ao estabelecimento sem usar o site?",
    answer:
      "A equipe pode adicionar clientes presenciais diretamente pelo Painel do Estabelecimento. Eles entram na mesma fila em SQLite com senha sequencial, mantendo a ordem justa para todos.",
  },
  {
    id: "estabelecimento",
    question: "O estabelecimento pode pausar novas entradas sem perder a fila atual?",
    answer:
      "Sim. Ao pausar a fila nas configurações do painel, novos clientes veem 'Fila indisponível', mas a equipe continua chamando e concluindo todos que já estavam aguardando.",
  },
];

export default async function AjudaPage() {
  const user = await getSessionUser();

  return (
    <>
      <Navbar user={user} activePath="/ajuda" />
      <main className="w-full max-w-[920px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-7">
        <div>
          <Badge>AJUDA</Badge>
          <BlurText
            text="Como podemos ajudar?"
            as="h1"
            className="text-[34px] md:text-[40px] font-bold text-[#071B2B] mt-3"
          />
          <p className="text-[16px] text-[rgba(7,27,43,0.68)] mt-1">
            Encontre as respostas para as principais dúvidas sobre o atendimento.
          </p>
        </div>

        <Accordion items={FAQ_ITEMS} defaultOpenId="sem-app" />

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <MagneticButton href="/" className="h-[48px] px-6">
            Voltar ao início
          </MagneticButton>
          <Link
            href="/demo"
            className="text-[14px] font-semibold text-[#167D8D] hover:underline"
          >
            Abrir central de demonstração →
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
