import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { LiveQueueTracker } from "@/components/fila/LiveQueueTracker";
import { PageTransition } from "@/components/motion/PageTransition";
import { getGuestTicketId, getSessionUser } from "@/lib/auth/session";
import { findLatestTicketForViewer } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function MinhaFilaPage() {
  const [user, guestTicketId] = await Promise.all([
    getSessionUser(),
    getGuestTicketId(),
  ]);

  const ticket = await findLatestTicketForViewer({
    userId: user?.id ?? null,
    guestTicketId,
  });

  return (
    <>
      <Navbar user={user} activePath="/minha-fila" />
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-8">
        <PageTransition>
          <LiveQueueTracker initialTicket={ticket} />
        </PageTransition>
      </main>
      <Footer />
    </>
  );
}
