import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { getMercadoPagoPayment } from "@/lib/payments/mercadopago";

export const dynamic = "force-dynamic";

/**
 * Webhook do Mercado Pago. Não confiamos no corpo da notificação:
 * buscamos o pagamento na API com nosso token e só então atualizamos o pedido.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const body = (await req.json().catch(() => ({}))) as { type?: string; data?: { id?: string } };
  const type = body.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const paymentId = body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id");
  if (type !== "payment" || !paymentId) return NextResponse.json({ ignored: true });

  const payment = await getMercadoPagoPayment(String(paymentId));
  if (!payment?.external_reference) return NextResponse.json({ ignored: true });

  const order = await db.query.orders.findFirst({ where: eq(orders.id, payment.external_reference) });
  if (!order) return NextResponse.json({ ignored: true });

  if (payment.status === "approved" && order.status !== "PAID") {
    await db.update(orders).set({ status: "PAID", paymentRef: String(payment.id) }).where(eq(orders.id, order.id));
    // Baixa de estoque dos itens físicos
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    for (const it of items) {
      await db
        .update(products)
        .set({ stock: sql`greatest(${products.stock} - ${it.quantity}, 0)` })
        .where(eq(products.id, it.productId));
    }
  } else if (["rejected", "cancelled", "refunded"].includes(payment.status) && order.status === "PENDING") {
    await db.update(orders).set({ status: "CANCELED" }).where(eq(orders.id, order.id));
  }
  return NextResponse.json({ ok: true });
}
