import Link from "next/link";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { StaffDashboardClient } from "@/components/painel/StaffDashboardClient";
import { PageTransition } from "@/components/motion/PageTransition";
import { getSessionUser } from "@/lib/auth/session";
import { getEstablishmentDashboard } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function PainelPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/painel/entrar");
  }

  const slug =
    user.staffEstablishments[0]?.establishmentSlug ??
    (user.role === "ADMIN" ? "clinica-horizonte" : null);

  if (!slug) {
    return (
      <>
        <Navbar user={user} activePath="/painel" />
        <main className="w-full max-w-[760px] mx-auto px-4 py-12">
          <Card tone="base" className="flex flex-col gap-4">
            <Badge className="w-fit">EQUIPE SEM PERMISSÃO</Badge>
            <h1 className="text-[30px] font-bold text-[#071B2B]">
              Acesso ao painel indisponível
            </h1>
            <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
              Sua conta atual ({user.email}) é uma conta de cliente e não possui acesso de equipe a nenhum estabelecimento.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/painel/entrar"
                className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold"
              >
                Entrar com conta da equipe
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#FFFFFF] border border-[#167D8D] hover:bg-[#E5F4F6] text-[#071B2B] text-[15px] font-semibold transition-colors"
              >
                Voltar ao início
              </Link>
            </div>
          </Card>
        </main>
        <Footer />
      </>
    );
  }

  const dashboard = await getEstablishmentDashboard(slug);
  if (!dashboard) {
    redirect("/");
  }

  return (
    <>
      <Navbar user={user} activePath="/painel" />
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-8">
        <PageTransition>
          <StaffDashboardClient initialData={dashboard} />
        </PageTransition>
      </main>
      <Footer />
    </>
  );
}
