import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge } from "@/components/ui/Primitives";
import { BlurText } from "@/components/motion/BlurText";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { InteractiveStepper } from "@/components/motion/InteractiveStepper";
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
          <BlurText
            text="Como funciona o Fila Zero"
            as="h1"
            className="text-[36px] md:text-[44px] font-bold text-[#071B2B] mt-3"
          />
          <p className="text-[17px] text-[rgba(7,27,43,0.68)] mt-2 max-w-[680px]">
            Mais leve esperar sabendo. Você vê quantas pessoas estão na frente antes de sair de casa, entra pelo navegador e acompanha ao vivo.
          </p>
        </div>

        <InteractiveStepper />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SpotlightCard tone="white" className="flex flex-col gap-3">
            <Badge className="w-fit">01 · TRANSPARÊNCIA</Badge>
            <h2 className="text-[20px] font-bold text-[#071B2B]">
              Estimativa em tempo real
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              O sistema calcula a previsão com base no ritmo real dos últimos atendimentos concluídos nos últimos 30 minutos.
            </p>
          </SpotlightCard>

          <SpotlightCard tone="soft" className="flex flex-col gap-3">
            <Badge className="w-fit">02 · LIBERDADE</Badge>
            <h2 className="text-[20px] font-bold text-[#071B2B]">
              Sinalize que está a caminho
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              Quando restar pouca gente, avise a equipe com um toque e chegue no horário certo sem lotar a recepção.
            </p>
          </SpotlightCard>

          <SpotlightCard tone="white" className="flex flex-col gap-3">
            <Badge className="w-fit">03 · COMPARTILHAMENTO</Badge>
            <h2 className="text-[20px] font-bold text-[#071B2B]">
              Link público seguro
            </h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              Envie um link ao vivo para acompanhantes. Assim que o atendimento termina, o acesso público expira.
            </p>
          </SpotlightCard>
        </section>

        <div>
          <MagneticButton href="/" className="h-[52px] px-6">
            Encontrar uma fila agora →
          </MagneticButton>
        </div>
      </main>
      <Footer />
    </>
  );
}
