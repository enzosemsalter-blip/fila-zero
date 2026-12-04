import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Badge, Card } from "@/components/ui/Primitives";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F5F7F8] px-6 py-10 flex flex-col items-center justify-center">
      <div className="mb-8">
        <BrandLogo />
      </div>
      <Card tone="panel" className="max-w-[520px] w-full flex flex-col gap-4 text-center items-center">
        <Badge>404</Badge>
        <h1 className="text-[30px] font-bold text-[#071B2B]">
          Página não encontrada
        </h1>
        <p className="text-[15px] text-[rgba(7,27,43,0.68)]">
          O endereço que você acessou não existe ou foi movido.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center h-[48px] px-6 rounded-[16px] bg-[#071B2B] text-[#EEEEEE] text-[15px] font-semibold mt-2"
        >
          Voltar ao início
        </Link>
      </Card>
    </div>
  );
}
