import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { PageTransition } from "@/components/motion/PageTransition";
import { InteractiveExplorer } from "@/components/product/InteractiveExplorer";
import { getSessionUser } from "@/lib/auth/session";
import {
  listCategories,
  listCities,
  searchEstablishments,
} from "@/lib/queue/service";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; cidade?: string; q?: string }>;
}) {
  const { categoria = "todas", cidade = "São Paulo, SP", q = "" } =
    await searchParams;

  const [user, categories, cities, places] = await Promise.all([
    getSessionUser(),
    listCategories(),
    listCities(),
    searchEstablishments({ city: "Todas" }),
  ]);

  return (
    <>
      <Navbar user={user} activePath="/" />

      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-8">
        <PageTransition>
          <InteractiveExplorer
            initialPlaces={places}
            categories={categories}
            cities={cities}
            initialCategory={categoria}
            initialCity={cidade}
            initialQuery={q}
          />
        </PageTransition>
      </main>

      <Footer />
    </>
  );
}
