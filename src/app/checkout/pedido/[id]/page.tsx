import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { brl, dateBR } from "@/lib/format";

export const metadata = { title: "Pedido" };

export default async function Pedido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireUser(`/checkout/pedido/${id}`);
  const order = await db.query.orders.findFirst({
    where: and(eq(orders.id, id), eq(orders.userId, session.sub)),
    with: { items: true },
  });
  if (!order) notFound();
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="text-xs uppercase tracking-[0.3em] text-gold/80">Pedido #{order.id.slice(0, 8)}</p>
      <h1 className="mt-3 font-display text-4xl">
        {order.status === "PAID" ? "Pagamento confirmado ✓" : order.status === "CANCELED" ? "Pedido cancelado" : "Pedido recebido"}
      </h1>
      <p className="mt-2 text-mist">{dateBR(order.createdAt)}</p>
      <ul className="card mt-8 divide-y divide-line">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between p-4">
            <span>{i.quantity}× {i.name}</span>
            <span>{brl(i.priceCents * i.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between p-4 font-medium">
          <span>Total</span>
          <span className="text-gold-soft">{brl(order.totalCents)}</span>
        </li>
      </ul>
      {order.status === "PENDING" && (
        <div className="card mt-6 p-5 text-sm text-mist">
          {order.checkoutUrl ? (
            <>
              Ainda não identificamos o pagamento.{" "}
              <a href={order.checkoutUrl} className="text-gold">Voltar ao pagamento ↗</a>
            </>
          ) : (
            "Nossa equipe vai entrar em contato pelo seu e-mail com os dados para pagamento (PIX)."
          )}
        </div>
      )}
      <Link href="/conta" className="btn btn-ghost mt-8">Ver meus pedidos</Link>
    </div>
  );
}
