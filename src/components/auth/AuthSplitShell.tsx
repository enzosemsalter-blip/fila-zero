"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { QueueAvatarRow } from "@/components/ui/Primitives";
import { QueueAvatar } from "@/components/ui/QueueAvatar";
import { DotGridBackground } from "@/components/motion/DotGridBackground";
import { BlurText } from "@/components/motion/BlurText";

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
    <div className="min-h-screen bg-[#F2F4F5] px-6 md:px-12 lg:px-20 py-8 flex flex-col">
      <header className="w-full max-w-[1280px] mx-auto flex items-center justify-between mb-8 lg:mb-10">
        <BrandLogo />
        <Link
          href={backHref}
          className="text-[14px] font-semibold text-[#071B2B] underline underline-offset-4 hover:text-[#167D8D] transition-colors"
        >
          {backLabel}
        </Link>
      </header>

      <main className="w-full max-w-[1280px] mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <aside className="hidden lg:flex relative lg:col-span-6 bg-[#071B2B] rounded-[26px] p-[52px] min-h-[560px] flex-col justify-between overflow-hidden shadow-card">
          <DotGridBackground variant="dark" />

          <div className="relative z-10">
            <BlurText
              text={sideTitle}
              as="h2"
              className="text-[46px] xl:text-[50px] font-bold text-[#EEEEEE] leading-[1.12] max-w-[480px]"
            />
            <p className="mt-5 text-[19px] text-[#B9E4E8] leading-[1.45] max-w-[442px]">
              {sideSubtitle}
            </p>
          </div>

          <div className="relative z-10 mt-10 bg-[#B9E4E8] rounded-[20px] p-6 max-w-[442px] shadow-card">
            <p className="text-[22px] font-bold text-[#071B2B]">
              3 pessoas na sua frente
            </p>
            <div className="mt-4 flex items-center gap-3">
              <QueueAvatarRow count={3} maxShow={3} numbered={false} size="md" />
              <div className="h-[2px] flex-1 max-w-[36px] rounded-full bg-[#167D8D]/40" />
              <div className="inline-flex items-center gap-2 pr-3 pl-1 py-1 rounded-full bg-[#071B2B] text-[#FFFFFF] shadow-sm">
                <QueueAvatar isYou size="sm" />
                <span className="text-[13px] font-bold">Você</span>
              </div>
            </div>
          </div>
        </aside>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-6 w-full max-w-[460px] mx-auto lg:mx-0 pt-2 lg:pt-8"
        >
          <div className="mb-6">
            <h1 className="text-[32px] md:text-[40px] font-bold text-[#071B2B] leading-[1.15]">
              {title}
            </h1>
            <p className="mt-2 text-[15px] text-[rgba(7,27,43,0.76)]">
              {subtitle}
            </p>
          </div>
          {children}
        </motion.section>
      </main>
    </div>
  );
}
