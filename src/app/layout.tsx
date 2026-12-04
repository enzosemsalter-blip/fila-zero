import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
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
      <body className="min-h-screen bg-[#EEEEEE] text-[#071B2B] flex flex-col">
        {children}
      </body>
    </html>
  );
}
