import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { SharedQueueView } from "@/components/fila/SharedQueueView";
import { getSessionUser } from "@/lib/auth/session";
import { getSharedTicketView } from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function PublicSharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [user, initialData] = await Promise.all([
    getSessionUser(),
    getSharedTicketView(token),
  ]);

  return (
    <>
      <Navbar user={user} activePath="/buscar" />
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex justify-center">
        <SharedQueueView token={token} initialData={initialData} />
      </main>
      <Footer />
    </>
  );
}
