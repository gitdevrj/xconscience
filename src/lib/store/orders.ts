import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";

/**
 * Muda o status do pedido e ajusta o estoque dos produtos físicos:
 * ao virar PAID dá baixa; se um pedido pago for cancelado/reaberto, devolve.
 */
export async function setOrderStatus(orderId: string, status: "PENDING" | "PAID" | "CANCELED", paymentRef?: string) {
  const order = await db.query.orders.findFirst({ where: eq(orders.id, orderId) });
  if (!order || order.status === status) return order;

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  const delta = status === "PAID" ? -1 : order.status === "PAID" ? 1 : 0;
  if (delta !== 0) {
    for (const it of items) {
      const p = await db.query.products.findFirst({ where: eq(products.id, it.productId) });
      if (!p || p.digital) continue;
      await db
        .update(products)
        .set({ stock: sql`greatest(${products.stock} + ${delta * it.quantity}, 0)` })
        .where(eq(products.id, it.productId));
    }
  }
  const [updated] = await db
    .update(orders)
    .set({ status, ...(paymentRef ? { paymentRef } : {}) })
    .where(eq(orders.id, orderId))
    .returning();
  return updated;
}
