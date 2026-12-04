import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-8 mt-auto border-t border-[rgba(7,27,43,0.12)]">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[13px] text-[rgba(7,27,43,0.68)]">
        <p>
          <strong className="text-[#071B2B]">fila zero</strong> · Mais tempo para o que importa.
        </p>
        <div className="flex flex-wrap items-center gap-5 font-semibold text-[#071B2B]">
          <Link href="/buscar" className="hover:underline">
            Buscar filas
          </Link>
          <Link href="/minha-fila" className="hover:underline">
            Minha fila
          </Link>
          <Link href="/painel/entrar" className="hover:underline">
            Painel do estabelecimento
          </Link>
          <Link href="/ajuda" className="hover:underline">
            Ajuda
          </Link>
          <Link href="/demo" className="text-[#167D8D] hover:underline">
            Modo demonstração
          </Link>
        </div>
      </div>
    </footer>
  );
}
