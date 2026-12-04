import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { DemoControls } from "@/components/demo/DemoControls";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function DemoPage() {
  const user = await getSessionUser();

  return (
    <>
      <Navbar user={user} activePath="/demo" />
      <main className="w-full max-w-[1100px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-6">
        <div>
          <Badge>MODO DEMONSTRAÇÃO · TRABALHO ACADÊMICO</Badge>
          <h1 className="text-[34px] font-bold text-[#071B2B] mt-3">
            Central de Apresentação e Cenários
          </h1>
          <p className="text-[16px] text-[rgba(7,27,43,0.68)] mt-1">
            Use esta página durante a apresentação para avançar a fila no banco SQLite e navegar pelos cenários mapeados no Figma.
          </p>
        </div>

        <Card tone="panel" className="flex flex-col gap-4">
          <h2 className="text-[20px] font-bold text-[#071B2B]">
            Controles em tempo real no banco
          </h2>
          <DemoControls />
        </Card>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card tone="base" className="flex flex-col gap-2">
            <Badge className="w-fit">CREDENCIAIS DE TESTE</Badge>
            <p className="text-[15px] mt-2">
              <strong>Cliente:</strong> alex@exemplo.com · <code>FilaZero@2026</code>
            </p>
            <p className="text-[15px]">
              <strong>Equipe (Clínica Horizonte):</strong> equipe@horizonte.com ·{" "}
              <code>FilaZero@2026</code>
            </p>
          </Card>

          <Card tone="base" className="flex flex-col gap-3">
            <Badge className="w-fit">CENÁRIOS DO FIGMA</Badge>
            <div className="flex flex-wrap gap-3 text-[14px] font-semibold text-[#167D8D]">
              <Link href="/lugar/clinica-horizonte" className="hover:underline">
                Clínica Horizonte (aberta)
              </Link>
              <Link href="/lugar/laboratorio-vida/entrar/9" className="hover:underline">
                Fila indisponível (pausada)
              </Link>
              <Link href="/buscar?q=inexistente&cidade=Todas" className="hover:underline">
                Nenhuma fila encontrada
              </Link>
              <Link href="/f/token-expirado" className="hover:underline">
                Link compartilhado indisponível
              </Link>
              <Link href="/nova-senha?token=expirado" className="hover:underline">
                Link de senha expirado
              </Link>
              <Link href="/ui" className="hover:underline">
                Design System (/ui)
              </Link>
            </div>
          </Card>
        </section>
      </main>
      <Footer />
    </>
  );
}
