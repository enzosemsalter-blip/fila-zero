import { redirect } from "next/navigation";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { NotifySettingsClient } from "@/components/fila/NotifySettingsClient";
import { getGuestTicketId, getSessionUser } from "@/lib/auth/session";
import { findLatestTicketForViewer } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function AvisosPage() {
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
        <Card tone="panel" className="flex flex-col gap-4">
          <Badge className="w-fit">AVISOS</Badge>
          <NotifySettingsClient
            ticketId={ticket.id}
            initialEnabled={ticket.notifyEnabled}
          />
        </Card>
      </main>
      <Footer />
    </>
  );
}
