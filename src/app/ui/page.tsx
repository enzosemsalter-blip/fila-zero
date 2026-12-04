import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { DesignSystemShowcase } from "@/components/product/DesignSystemShowcase";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function DesignSystemPage() {
  const user = await getSessionUser();

  return (
    <>
      <Navbar user={user} activePath="/ui" />
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10">
        <DesignSystemShowcase />
      </main>
      <Footer />
    </>
  );
}
