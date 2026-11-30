import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getMercadoPagoPayment } from "@/lib/payments/mercadopago";
import { setOrderStatus } from "@/lib/store/orders";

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

  if (payment.status === "approved") {
    await setOrderStatus(order.id, "PAID", String(payment.id));
  } else if (["rejected", "cancelled", "refunded", "charged_back"].includes(payment.status)) {
    await setOrderStatus(order.id, "CANCELED", String(payment.id));
  }
  return NextResponse.json({ ok: true });
}
