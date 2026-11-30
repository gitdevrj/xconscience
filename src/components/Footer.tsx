import Link from "next/link";
import { Sigil } from "./Sigil";
import { Decrypt } from "./Decrypt";

const link = "link-quiet font-mono text-[0.62rem] uppercase tracking-[0.24em]";

export function Footer() {
  return (
    <footer className="mt-40 px-5 pb-14 md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
        <Sigil className="h-8 w-8 text-mist/60" />
        <p className="mt-8 font-display text-2xl italic text-light/70">Quem procura já foi encontrado.</p>
        <p className="label-mono mt-4 !text-[0.55rem] !text-mist/40">
          <Decrypt text="O véu é mais fino do que parece" speed={30} />
        </p>
        <nav className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3">
          <Link href="/assuntos" className={link}>Assuntos</Link>
          <Link href="/biblioteca" className={link}>Biblioteca</Link>
          <Link href="/loja" className={link}>Loja</Link>
          <Link href="/manifesto" className={link}>Manifesto</Link>
        </nav>
        <div className="mt-16 h-px w-full max-w-xs bg-gradient-to-r from-transparent via-line to-transparent" />
        <p className="mt-6 max-w-md text-xs leading-relaxed text-mist/60">
          Os conteúdos externos pertencem aos seus autores e são indicados com link para a fonte original.
        </p>
        <p className="label-mono mt-4 !text-[0.58rem] !text-mist/40">© {new Date().getFullYear()} · xconscience</p>
      </div>
    </footer>
  );
}
