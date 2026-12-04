import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge } from "@/components/ui/Primitives";
import { BlurText } from "@/components/motion/BlurText";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ParaNegociosPage() {
  const user = await getSessionUser();

  return (
    <>
      <Navbar user={user} activePath="/para-negocios" />
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-8">
        <div className="max-w-[740px]">
          <Badge>PARA NEGÓCIOS</Badge>
          <BlurText
            text="Fila mais clara para todo mundo."
            as="h1"
            className="text-[36px] md:text-[44px] font-bold text-[#071B2B] mt-3 leading-tight"
          />
          <p className="text-[17px] text-[rgba(7,27,43,0.68)] mt-2">
            Reduza a lotação na recepção. As pessoas acompanham a fila pelo celular e sua equipe chama a próxima com um clique.
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <SpotlightCard tone="panel" className="md:col-span-7 flex flex-col gap-3">
            <Badge className="w-fit">PAINEL AO VIVO</Badge>
            <h2 className="text-[24px] font-bold text-[#071B2B]">
              Chamadas e atendimento em um só lugar
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
              Veja quem chegou, há quanto tempo aguarda, chame o próximo, inicie e conclua atendimentos ou registre ausências com histórico completo no banco SQLite.
            </p>
          </SpotlightCard>

          <SpotlightCard tone="dark" className="md:col-span-5 flex flex-col gap-3">
            <Badge variant="ice" className="w-fit">
              ATENDIMENTO PRESENCIAL
            </Badge>
            <h2 className="text-[22px] font-bold text-[#EEEEEE]">
              Walk-in integrado
            </h2>
            <p className="text-[15px] text-[#B9E4E8]">
              Quem chega sem celular é incluído pela recepção na mesma fila em segundos, mantendo a ordem justa.
            </p>
          </SpotlightCard>

          <SpotlightCard tone="white" className="md:col-span-6 flex flex-col gap-3">
            <h2 className="text-[22px] font-bold text-[#071B2B]">
              Pausa rápida sem perder a fila
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
              Feche novas entradas no fim do expediente com um switch no painel enquanto finaliza quem já está aguardando.
            </p>
          </SpotlightCard>

          <SpotlightCard tone="soft" className="md:col-span-6 flex flex-col gap-3">
            <h2 className="text-[22px] font-bold text-[#071B2B]">
              Auditoria e espera média real
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.76)]">
              Acompanhe eventos recentes da equipe e o tempo médio dos últimos 30 minutos calculado automaticamente.
            </p>
          </SpotlightCard>
        </section>

        <div className="flex flex-wrap gap-4">
          <MagneticButton href="/painel/entrar" className="h-[52px] px-6">
            Entrar no painel da equipe →
          </MagneticButton>
          <MagneticButton
            href="/painel/ajuda"
            variant="secondary"
            className="h-[52px] px-6"
          >
            Ver credenciais de demonstração
          </MagneticButton>
        </div>
      </main>
      <Footer />
    </>
  );
}
