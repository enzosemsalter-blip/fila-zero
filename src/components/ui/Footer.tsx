import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-8 mt-auto border-t border-[rgba(7,27,43,0.10)]">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[13px] text-[rgba(7,27,43,0.68)]">
        <p>
          <strong className="text-[#071B2B]">fila zero</strong> · Mais tempo para o que importa.
        </p>
        <div className="flex flex-wrap items-center gap-5 font-semibold text-[#071B2B]">
          <Link href="/buscar" className="hover:text-[#167D8D] transition-colors">
            Buscar filas
          </Link>
          <Link href="/minha-fila" className="hover:text-[#167D8D] transition-colors">
            Minha fila
          </Link>
          <Link href="/como-funciona" className="hover:text-[#167D8D] transition-colors">
            Como funciona
          </Link>
          <Link href="/para-negocios" className="hover:text-[#167D8D] transition-colors">
            Para negócios
          </Link>
          <Link href="/ajuda" className="hover:text-[#167D8D] transition-colors">
            Ajuda
          </Link>
        </div>
      </div>
    </footer>
  );
}
