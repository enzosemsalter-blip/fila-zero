import { redirect } from "next/navigation";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { WalkInForm } from "@/components/painel/WalkInForm";
import { getSessionUser } from "@/lib/auth/session";
import { getEstablishmentDashboard } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function PainelAdicionarPage() {
  const user = await getSessionUser();
  if (!user) redirect("/painel/entrar");

  const slug =
    user.staffEstablishments[0]?.establishmentSlug ??
    (user.role === "ADMIN" ? "clinica-horizonte" : null);
  if (!slug) redirect("/painel");

  const dashboard = await getEstablishmentDashboard(slug);
  if (!dashboard) redirect("/painel");

  return (
    <>
      <Navbar user={user} activePath="/painel/adicionar" />
      <main className="w-full max-w-[760px] mx-auto px-4 py-10">
        <Card tone="panel" className="flex flex-col gap-4">
          <Badge className="w-fit">ESTABELECIMENTO</Badge>
          <WalkInForm
            slug={dashboard.establishment.slug}
            services={dashboard.services}
          />
        </Card>
      </main>
      <Footer />
    </>
  );
}
