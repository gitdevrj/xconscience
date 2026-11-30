import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { favorites, orders } from "@/db/schema";
import { ContentGrid } from "@/components/ContentCard";
import { requireUser } from "@/lib/auth";
import { brl, dateBR } from "@/lib/format";
import type { ContentWithTopic } from "@/lib/queries";

export const metadata = { title: "Minha conta" };

const STATUS: Record<string, string> = { PENDING: "Aguardando pagamento", PAID: "Pago", CANCELED: "Cancelado" };

export default async function Conta() {
  const session = await requireUser("/conta");
  const [favRows, myOrders] = await Promise.all([
    db.query.favorites.findMany({
      where: eq(favorites.userId, session.sub),
      orderBy: [desc(favorites.createdAt)],
      with: { content: { with: { topic: { columns: { slug: true, name: true, icon: true } } } } },
    }),
    db.query.orders.findMany({
      where: eq(orders.userId, session.sub),
      orderBy: [desc(orders.createdAt)],
      with: { items: true },
    }),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <h1 className="font-display text-5xl">Minha conta</h1>
      <p className="mt-2 text-mist">{session.name} · {session.email}</p>

      <section className="mt-12">
        <h2 className="mb-5 font-display text-3xl">Favoritos</h2>
        {favRows.length ? (
          <ContentGrid items={favRows.map((f) => f.content as ContentWithTopic)} signedIn />
        ) : (
          <p className="card p-6 text-mist">Você ainda não salvou nenhum conteúdo. Use ☆ Salvar nas páginas de conteúdo.</p>
        )}
      </section>

      <section className="mt-14">
        <h2 className="mb-5 font-display text-3xl">Pedidos</h2>
        {myOrders.length ? (
          <div className="card divide-y divide-line">
            {myOrders.map((o) => (
              <Link key={o.id} href={`/checkout/pedido/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-deep/60">
                <div>
                  <p className="font-medium">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</p>
                  <p className="text-sm text-mist">{dateBR(o.createdAt)} · #{o.id.slice(0, 8)}</p>
                </div>
                <div className="text-right">
                  <p className="text-gold-soft">{brl(o.totalCents)}</p>
                  <p className={`text-xs ${o.status === "PAID" ? "text-ok" : o.status === "CANCELED" ? "text-bad" : "text-warn"}`}>{STATUS[o.status]}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="card p-6 text-mist">Nenhum pedido ainda.</p>
        )}
      </section>
    </div>
  );
}
