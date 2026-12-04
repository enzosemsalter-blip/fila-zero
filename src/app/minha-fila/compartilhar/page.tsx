import { redirect } from "next/navigation";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge, Card } from "@/components/ui/Primitives";
import { ShareLinkManager } from "@/components/fila/ShareLinkManager";
import { getGuestTicketId, getSessionUser } from "@/lib/auth/session";
import {
  createOrGetShareLink,
  findLatestTicketForViewer,
} from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function CompartilharPage() {
  const [user, guestTicketId] = await Promise.all([
    getSessionUser(),
    getGuestTicketId(),
  ]);

  const ticket = await findLatestTicketForViewer({
    userId: user?.id ?? null,
    guestTicketId,
  });

  if (!ticket) redirect("/minha-fila");

  const activeLink =
    ticket.shareToken ?? (await createOrGetShareLink(ticket.id)).token;

  return (
    <>
      <Navbar user={user} activePath="/minha-fila" />
      <main className="w-full max-w-[760px] mx-auto px-4 py-10">
        <Card tone="panel" className="flex flex-col gap-4">
          <Badge className="w-fit">COMPARTILHAMENTO</Badge>
          <ShareLinkManager ticketId={ticket.id} initialToken={activeLink} />
        </Card>
      </main>
      <Footer />
    </>
  );
}
