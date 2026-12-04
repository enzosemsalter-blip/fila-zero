import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppProviders } from "@/components/product/AppProviders";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fila Zero — Seu tempo vale mais",
  description:
    "Veja a fila antes de sair de casa. Entre na fila pelo celular, acompanhe ao vivo e chegue na hora certa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="min-h-screen bg-[#F5F7F8] text-[#071B2B] flex flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
