import { asc } from "drizzle-orm";
import { db } from "@/db";
import { products, type Product } from "@/db/schema";
import { brl } from "@/lib/format";
import { saveProductAction } from "../actions";

export const metadata = { title: "Produtos" };

function ProductForm({ p }: { p?: Product }) {
  return (
    <form action={saveProductAction} className="grid gap-3 md:grid-cols-6">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="md:col-span-3"><label className="label">Nome</label><input name="name" className="input" defaultValue={p?.name} required /></div>
      <div className="md:col-span-1"><label className="label">Categoria</label><input name="category" className="input" defaultValue={p?.category ?? "Geral"} /></div>
      <div className="md:col-span-1"><label className="label">Preço (R$)</label><input name="price" className="input" defaultValue={p ? (p.priceCents / 100).toFixed(2).replace(".", ",") : ""} required /></div>
      <div className="md:col-span-1"><label className="label">Estoque</label><input name="stock" type="number" className="input" defaultValue={p?.stock ?? 0} /></div>
      <div className="md:col-span-6"><label className="label">Descrição</label><textarea name="description" rows={2} className="input" defaultValue={p?.description} /></div>
      <div className="md:col-span-3"><label className="label">URL da imagem (opcional)</label><input name="imageUrl" className="input" defaultValue={p?.imageUrl ?? ""} /></div>
      <label className="flex items-end gap-2 pb-3 text-sm text-mist"><input type="checkbox" name="digital" defaultChecked={p?.digital} /> Digital</label>
      <label className="flex items-end gap-2 pb-3 text-sm text-mist"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> Ativo na loja</label>
      <div className="flex items-end"><button className="btn btn-primary w-full">{p ? "Salvar" : "Criar produto"}</button></div>
    </form>
  );
}

export default async function Produtos() {
  const rows = await db.select().from(products).orderBy(asc(products.category), asc(products.name));
  return (
    <div>
      <h1 className="font-display text-4xl">Produtos</h1>
      <section className="card mt-6 p-5">
        <h2 className="mb-4 font-display text-xl">Novo produto</h2>
        <ProductForm />
      </section>
      <div className="mt-6 space-y-3">
        {rows.map((p) => (
          <details key={p.id} className="card p-4">
            <summary className="flex cursor-pointer flex-wrap items-center gap-3">
              <span className="font-medium">{p.name}</span>
              <span className="chip">{p.category}</span>
              {!p.active && <span className="chip text-bad">inativo</span>}
              <span className="ml-auto text-gold-soft">{brl(p.priceCents)}</span>
              <span className="text-sm text-mist">{p.digital ? "digital" : `${p.stock} un.`}</span>
            </summary>
            <div className="mt-4"><ProductForm p={p} /></div>
          </details>
        ))}
      </div>
    </div>
  );
}
