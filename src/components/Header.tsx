import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions";
import { CartLink } from "./cart";
import { Sigil } from "./Sigil";
import { Decrypt } from "./Decrypt";

const nav = "link-quiet font-mono text-[0.65rem] uppercase tracking-[0.24em]";

export async function Header() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-40 bg-gradient-to-b from-void via-void/85 to-transparent backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-7xl items-center gap-10 px-5 py-6 md:px-10">
        <Link href="/" className="group flex items-center gap-3" aria-label="xconscience — início">
          <Sigil small className="h-6 w-6 text-light/80 transition duration-700 group-hover:text-light group-hover:drop-shadow-[0_0_8px_rgba(233,230,223,0.35)]" />
          <span className="font-mono text-[0.72rem] lowercase tracking-[0.42em] text-light/90"><Decrypt text="xconscience" trigger="hover" /></span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/assuntos" className={nav}><Decrypt text="Assuntos" trigger="hover" /></Link>
          <Link href="/biblioteca" className={nav}><Decrypt text="Biblioteca" trigger="hover" /></Link>
          <Link href="/loja" className={nav}><Decrypt text="Loja" trigger="hover" /></Link>
          {session && <Link href="/membros" className={nav}><Decrypt text="Membros" trigger="hover" /></Link>}
          {session?.role === "ADMIN" && <Link href="/admin" className={nav}><Decrypt text="Admin" trigger="hover" /></Link>}
        </nav>
        <div className="ml-auto flex items-center gap-7">
          <CartLink />
          {session ? (
            <>
              <Link href="/conta" className={nav}>{session.name.split(" ")[0]}</Link>
              <form action={logoutAction}>
                <button className={nav}><Decrypt text="Sair" trigger="hover" /></button>
              </form>
            </>
          ) : (
            <Link href="/entrar" className={nav}><Decrypt text="Entrar" trigger="hover" /></Link>
          )}
        </div>
      </div>
      <nav className="flex gap-6 overflow-x-auto px-5 pb-4 md:hidden">
        <Link href="/assuntos" className={nav}><Decrypt text="Assuntos" trigger="hover" /></Link>
        <Link href="/biblioteca" className={nav}><Decrypt text="Biblioteca" trigger="hover" /></Link>
        <Link href="/loja" className={nav}><Decrypt text="Loja" trigger="hover" /></Link>
        {session && <Link href="/membros" className={nav}><Decrypt text="Membros" trigger="hover" /></Link>}
        {session?.role === "ADMIN" && <Link href="/admin" className={nav}><Decrypt text="Admin" trigger="hover" /></Link>}
      </nav>
    </header>
  );
}
