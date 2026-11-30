import "server-only";

/**
 * Integração com o Mercado Pago Checkout Pro.
 * Docs: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro
 * Sem MERCADOPAGO_ACCESS_TOKEN, retorna null e o pedido fica pendente para pagamento manual/PIX.
 */
const API = "https://api.mercadopago.com";

function token() {
  return process.env.MERCADOPAGO_ACCESS_TOKEN || null;
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export async function createMercadoPagoCheckout(input: {
  orderId: string;
  payerEmail: string;
  items: { title: string; quantity: number; unitPriceCents: number }[];
}): Promise<{ preferenceId: string; url: string } | null> {
  const t = token();
  if (!t) return null;
  const base = siteUrl();
  const res = await fetch(`${API}/checkout/preferences`, {
    method: "POST",
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json", "X-Idempotency-Key": input.orderId },
    body: JSON.stringify({
      external_reference: input.orderId,
      payer: { email: input.payerEmail },
      items: input.items.map((i) => ({
        title: i.title,
        quantity: i.quantity,
        unit_price: i.unitPriceCents / 100,
        currency_id: "BRL",
      })),
      back_urls: {
        success: `${base}/checkout/pedido/${input.orderId}`,
        pending: `${base}/checkout/pedido/${input.orderId}`,
        failure: `${base}/checkout/pedido/${input.orderId}`,
      },
      auto_return: base.startsWith("https") ? "approved" : undefined,
      notification_url: base.startsWith("https") ? `${base}/api/webhooks/mercadopago` : undefined,
      statement_descriptor: "XCONSCIENCE",
    }),
  });
  if (!res.ok) throw new Error(`Mercado Pago ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { id: string; init_point: string };
  return { preferenceId: data.id, url: data.init_point };
}

/** Consulta um pagamento (usado pelo webhook para confirmar o status de forma segura) */
export async function getMercadoPagoPayment(paymentId: string) {
  const t = token();
  if (!t) return null;
  const res = await fetch(`${API}/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Bearer ${t}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as { id: number; status: string; external_reference?: string };
}
