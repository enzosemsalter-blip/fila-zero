import Link from "next/link";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { getGuestTicketId, getSessionUser } from "@/lib/auth/session";
import { findLatestTicketForViewer } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function OpcoesDaFilaPage() {
  const [user, guestTicketId] = await Promise.all([
    getSessionUser(),
    getGuestTicketId(),
  ]);

  const ticket = await findLatestTicketForViewer({
    userId: user?.id ?? null,
    guestTicketId,
  });

  if (!ticket) redirect("/minha-fila");

  return (
    <>
      <Navbar user={user} activePath="/minha-fila" />
      <main className="w-full max-w-[760px] mx-auto px-4 py-10">
        <Card tone="panel" className="flex flex-col gap-5">
          <Badge className="w-fit">SUA FILA</Badge>
          <h1 className="text-[32px] font-bold text-[#071B2B]">
            Opções da fila
          </h1>
          <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
            Compartilhe seu acompanhamento, ajuste o aviso ou libere sua vaga.
          </p>

          <div className="flex flex-col gap-3 pt-2">
            <Link
              href="/minha-fila/compartilhar"
              className="h-[52px] px-5 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] flex items-center justify-between font-semibold text-[#071B2B] hover:bg-[#E5F4F6] transition-colors"
            >
              <span>Compartilhar minha fila</span>
              <span>→</span>
            </Link>
            <Link
              href="/minha-fila/avisos"
              className="h-[52px] px-5 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] flex items-center justify-between font-semibold text-[#071B2B] hover:bg-[#E5F4F6] transition-colors"
            >
              <span>
                {ticket.notifyEnabled ? "Gerenciar aviso ativado" : "Ativar aviso"}
              </span>
              <span>→</span>
            </Link>
            <Link
              href="/minha-fila/sair"
              className="h-[52px] px-5 rounded-[16px] bg-[#FFFFFF] border border-[rgba(7,27,43,0.22)] flex items-center justify-between font-semibold text-[#071B2B] hover:bg-[#F5F7F8] transition-colors"
            >
              <span>Sair da fila</span>
              <span>→</span>
            </Link>
          </div>

          <Link
            href="/minha-fila"
            className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold w-fit"
          >
            Voltar para minha fila
          </Link>
        </Card>
      </main>
      <Footer />
    </>
  );
}
