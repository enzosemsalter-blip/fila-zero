import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function AuthSplitShell({
  title,
  subtitle,
  children,
  backHref = "/",
  backLabel = "Voltar ao início",
  sideTitle = "Sua fila, no seu ritmo.",
  sideSubtitle = "Saiba quantas pessoas estão na sua frente e acompanhe a espera em um só lugar.",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  sideTitle?: string;
  sideSubtitle?: string;
}) {
  return (
    <div className="min-h-screen bg-[#EEEEEE] px-6 md:px-12 lg:px-20 py-8 flex flex-col">
      <header className="w-full max-w-[1280px] mx-auto flex items-center justify-between mb-8 lg:mb-10">
        <BrandLogo />
        <Link
          href={backHref}
          className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 hover:opacity-80"
        >
          {backLabel}
        </Link>
      </header>

      <main className="w-full max-w-[1280px] mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <aside className="hidden lg:flex lg:col-span-6 bg-[#071B2B] rounded-[26px] p-[52px] min-h-[560px] flex-col justify-between overflow-hidden">
          <div>
            <h2 className="text-[46px] xl:text-[50px] font-bold text-[#EEEEEE] leading-[1.12] max-w-[480px]">
              {sideTitle}
            </h2>
            <p className="mt-5 text-[19px] text-[#B9E4E8] leading-[1.45] max-w-[442px]">
              {sideSubtitle}
            </p>
          </div>

          <div className="mt-10 bg-[#B9E4E8] rounded-[18px] p-6 max-w-[442px]">
            <p className="text-[22px] font-bold text-[#071B2B]">
              3 pessoas na sua frente
            </p>
            <div className="mt-4 flex items-center gap-4">
              <img src="/assets/pessoa-na-fila.svg" alt="" width={32} height={40} />
              <img src="/assets/pessoa-na-fila.svg" alt="" width={32} height={40} />
              <img src="/assets/pessoa-na-fila.svg" alt="" width={32} height={40} />
              <span className="text-[15px] font-bold text-[#071B2B]">Você</span>
            </div>
          </div>
        </aside>

        <section className="lg:col-span-6 w-full max-w-[460px] mx-auto lg:mx-0 pt-2 lg:pt-8">
          <div className="mb-6">
            <h1 className="text-[32px] md:text-[40px] font-bold text-[#071B2B] leading-[1.15]">
              {title}
            </h1>
            <p className="mt-2 text-[15px] text-[rgba(7,27,43,0.76)]">
              {subtitle}
            </p>
          </div>
          {children}
        </section>
      </main>
    </div>
  );
}
