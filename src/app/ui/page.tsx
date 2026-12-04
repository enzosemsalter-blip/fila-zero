import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card, LiveDot, QueueAvatarRow } from "@/components/ui/Primitives";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function DesignSystemPage() {
  const user = await getSessionUser();

  return (
    <>
      <Navbar user={user} activePath="/ui" />
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-8">
        <div>
          <Badge>DESIGN SYSTEM · FIGMA</Badge>
          <h1 className="text-[38px] font-bold text-[#071B2B] mt-3">
            Tokens e Componentes do Fila Zero
          </h1>
          <p className="text-[16px] text-[rgba(7,27,43,0.68)] mt-1">
            Paleta, tipografia e peças extraídas diretamente do protótipo no Figma.
          </p>
        </div>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-[24px] p-5 bg-[#EEEEEE] border border-[rgba(7,27,43,0.23)]">
            <div className="h-12 rounded-[12px] bg-[#EEEEEE] border border-[rgba(7,27,43,0.23)]" />
            <p className="font-bold text-[14px] mt-3">Canvas</p>
            <p className="text-[13px] text-[rgba(7,27,43,0.68)]">#EEEEEE</p>
          </div>
          <div className="rounded-[24px] p-5 bg-[#EEEEEE] border border-[rgba(7,27,43,0.23)]">
            <div className="h-12 rounded-[12px] bg-[#071B2B]" />
            <p className="font-bold text-[14px] mt-3">Ink</p>
            <p className="text-[13px] text-[rgba(7,27,43,0.68)]">#071B2B</p>
          </div>
          <div className="rounded-[24px] p-5 bg-[#EEEEEE] border border-[rgba(7,27,43,0.23)]">
            <div className="h-12 rounded-[12px] bg-[#167D8D]" />
            <p className="font-bold text-[14px] mt-3">Teal Brand</p>
            <p className="text-[13px] text-[rgba(7,27,43,0.68)]">#167D8D</p>
          </div>
          <div className="rounded-[24px] p-5 bg-[#EEEEEE] border border-[rgba(7,27,43,0.23)]">
            <div className="h-12 rounded-[12px] bg-[#B9E4E8]" />
            <p className="font-bold text-[14px] mt-3">Ice</p>
            <p className="text-[13px] text-[rgba(7,27,43,0.68)]">#B9E4E8</p>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card tone="soft">
            <div className="flex items-center justify-between mb-4">
              <Badge>MENOR ESPERA</Badge>
              <span className="inline-flex items-center gap-2 text-[13px] font-semibold">
                <LiveDot /> Aberto agora
              </span>
            </div>
            <h2 className="text-[24px] font-bold">Card destaque</h2>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)] mt-1 mb-4">
              Exemplo de visualização de pessoas aguardando.
            </p>
            <QueueAvatarRow count={4} />
          </Card>

          <Card tone="panel">
            <Badge variant="dark">BOTÕES E TAGS</Badge>
            <div className="flex flex-wrap gap-3 mt-5">
              <button className="h-[52px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold">
                Ação principal →
              </button>
              <button className="h-[52px] px-6 rounded-[16px] bg-[#EEEEEE] border border-[#167D8D] text-[#071B2B] text-[15px] font-semibold">
                Ação secundária
              </button>
              <Badge>Tag Ice</Badge>
              <Badge variant="dark">Tag Dark</Badge>
            </div>
          </Card>
        </section>
      </main>
      <Footer />
    </>
  );
}
