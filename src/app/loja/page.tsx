import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { brl } from "@/lib/format";
import { listProducts } from "@/lib/queries";

export const metadata = { title: "Loja" };

export default async function Loja({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  const all = await listProducts();
  const categories = [...new Set(all.map((p) => p.category))];
  const items = categoria ? all.filter((p) => p.category === categoria) : all;
  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      <p className="label-mono">Loja</p>
      <h1 className="mt-3 font-display text-5xl">Ferramentas para a jornada</h1>
      <p className="mt-3 max-w-2xl text-mist">Produtos físicos e digitais escolhidos para apoiar sua prática e seus estudos.</p>
      <div className="mb-8 mt-8 flex flex-wrap gap-2">
        <Link href="/loja" className={`border px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] transition duration-500 ${!categoria ? "border-light text-light" : "border-line text-mist"}`}>Todos</Link>
        {categories.map((c) => (
          <Link key={c} href={`/loja?categoria=${encodeURIComponent(c)}`} className={`border px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] transition duration-500 ${categoria === c ? "border-light text-light" : "border-line text-mist"}`}>
            {c}
          </Link>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <Link key={p.id} href={`/loja/${p.slug}`} className="card group overflow-hidden transition hover:border-gold/50">
            <div className="aspect-[4/3] overflow-hidden">
              <ProductImage src={p.imageUrl} category={p.category} className="transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-5">
              <p className="text-xs uppercase tracking-wider text-mist">{p.category}{p.digital && " · digital"}</p>
              <h2 className="mt-1 font-display text-xl group-hover:text-gold-soft">{p.name}</h2>
              <p className="mt-2 text-sm text-mist line-clamp-2">{p.description}</p>
              <p className="mt-4 text-lg text-gold-soft">{brl(p.priceCents)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
