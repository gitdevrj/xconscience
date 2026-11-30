import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 text-sm text-mist md:grid-cols-3">
        <div>
          <p className="font-display text-lg text-light">xconscience</p>
          <p className="mt-2 max-w-xs">
            Um portal para expandir a consciência com conhecimento organizado, curado e conectado ao todo.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/assuntos" className="hover:text-light">Assuntos</Link>
          <Link href="/biblioteca" className="hover:text-light">Biblioteca</Link>
          <Link href="/loja" className="hover:text-light">Loja</Link>
          <Link href="/manifesto" className="hover:text-light">Manifesto</Link>
        </div>
        <div>
          <p>
            Os conteúdos externos pertencem aos seus autores e são indicados com link para a fonte original.
          </p>
          <p className="mt-3">© {new Date().getFullYear()} xconscience</p>
        </div>
      </div>
    </footer>
  );
}
