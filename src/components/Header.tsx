import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions";
import { CartLink } from "./cart";

export async function Header() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-void/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-gold/60 text-gold">✕</span>
          <span className="font-display text-xl tracking-wide">
            x<span className="text-gradient">conscience</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm text-mist md:flex">
          <Link href="/assuntos" className="hover:text-light">Assuntos</Link>
          <Link href="/biblioteca" className="hover:text-light">Biblioteca</Link>
          <Link href="/biblioteca?tipo=videos" className="hover:text-light">Vídeos</Link>
          <Link href="/loja" className="hover:text-light">Loja</Link>
          {session && <Link href="/membros" className="hover:text-light">Área de membros</Link>}
          {session?.role === "ADMIN" && <Link href="/admin" className="text-gold hover:text-gold-soft">Admin</Link>}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <CartLink />
          {session ? (
            <>
              <Link href="/conta" className="btn btn-ghost !px-4 !py-1.5">
                {session.name.split(" ")[0]}
              </Link>
              <form action={logoutAction}>
                <button className="text-sm text-mist hover:text-light">Sair</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/entrar" className="text-sm text-mist hover:text-light">Entrar</Link>
              <Link href="/cadastro" className="btn btn-primary !py-1.5">Abrir a mente</Link>
            </>
          )}
        </div>
      </div>
      <nav className="flex gap-4 overflow-x-auto border-t border-line/40 px-5 py-2 text-sm text-mist md:hidden">
        <Link href="/assuntos">Assuntos</Link>
        <Link href="/biblioteca">Biblioteca</Link>
        <Link href="/loja">Loja</Link>
        {session && <Link href="/membros">Membros</Link>}
        {session?.role === "ADMIN" && <Link href="/admin" className="text-gold">Admin</Link>}
      </nav>
    </header>
  );
}
