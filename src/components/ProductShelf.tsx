import Link from "next/link";
import type { Product } from "@/db/schema";
import { brl } from "@/lib/format";
import { Decrypt } from "./Decrypt";
import { ProductImage } from "./ProductImage";

/**
 * Vitrine de produtos ligados ao tema — a ponte entre quem consome o conteúdo e a loja.
 * Aparece nas páginas de trilha e de conteúdo.
 */
export function ProductShelf({
  products,
  title = "Para levar à prática",
  context,
}: {
  products: Product[];
  title?: string;
  /** Texto curto que liga o tema aos produtos, ex.: "Quem estuda projeção astral costuma começar por aqui." */
  context?: string;
}) {
  if (!products.length) return null;
  return (
    <section data-reveal className="mt-24 border-t border-line pt-12">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="label-mono">
            <Decrypt text="Objetos para a prática" />
          </p>
          <h2 className="mt-3 font-display text-3xl md:text-4xl">{title}</h2>
          {context && <p className="mt-3 max-w-lg text-sm text-mist">{context}</p>}
        </div>
        <Link href="/loja" className="link-quiet shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.24em]">
          <Decrypt text="Ver a loja" trigger="hover" /> →
        </Link>
      </div>
      <div className="mt-10 grid gap-8 sm:grid-cols-3">
        {products.map((p) => (
          <Link key={p.id} href={`/loja/${p.slug}`} className="group flex flex-col">
            <div className="aspect-[4/3] overflow-hidden border border-line transition duration-700 group-hover:border-mist/40">
              <ProductImage
                src={p.imageUrl}
                category={p.category}
                className="opacity-70 grayscale transition duration-1000 group-hover:opacity-100 group-hover:grayscale-0"
              />
            </div>
            <p className="label-mono mt-4 !text-[0.58rem]">{p.category}</p>
            <h3 className="mt-2 font-display text-xl text-light/85 transition duration-500 group-hover:text-light">{p.name}</h3>
            <p className="mt-auto pt-3 font-mono text-xs tracking-wider text-mist">{brl(p.priceCents)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
