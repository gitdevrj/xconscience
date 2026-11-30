import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { products } from "@/db/schema";
import { AddToCartButton } from "@/components/cart";
import { ProductImage } from "@/components/ProductImage";
import { brl } from "@/lib/format";

export default async function Produto({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await db.query.products.findFirst({ where: and(eq(products.slug, slug), eq(products.active, true)) });
  if (!p) notFound();
  const soldOut = !p.digital && p.stock <= 0;
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2">
      <div className="card aspect-square overflow-hidden">
        <ProductImage src={p.imageUrl} category={p.category} />
      </div>
      <div>
        <Link href={`/loja?categoria=${encodeURIComponent(p.category)}`} className="text-xs uppercase tracking-wider text-gold/80">{p.category}</Link>
        <h1 className="mt-2 font-display text-4xl">{p.name}</h1>
        <p className="mt-4 text-3xl text-gold-soft">{brl(p.priceCents)}</p>
        <p className="mt-6 leading-relaxed text-mist">{p.description}</p>
        <p className="mt-4 text-sm text-mist">
          {p.digital ? "Produto digital — acesso liberado após a confirmação do pagamento." : soldOut ? "Sem estoque no momento." : `${p.stock} em estoque.`}
        </p>
        <div className="mt-8 flex gap-3">
          <AddToCartButton
            disabled={soldOut}
            product={{ productId: p.id, slug: p.slug, name: p.name, priceCents: p.priceCents, digital: p.digital }}
          />
          <Link href="/carrinho" className="btn btn-ghost">Ver carrinho</Link>
        </div>
      </div>
    </div>
  );
}
