import { desc } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { brl } from "@/lib/format";
import { setOrderStatusAction } from "../actions";

export const metadata = { title: "Pedidos" };
const STATUS: Record<string, string> = { PENDING: "Pendente", PAID: "Pago", CANCELED: "Cancelado" };

export default async function Pedidos() {
  const rows = await db.query.orders.findMany({
    orderBy: [desc(orders.createdAt)],
    limit: 200,
    with: { items: true, user: { columns: { name: true, email: true } } },
  });
  return (
    <div>
      <h1 className="font-display text-4xl">Pedidos</h1>
      <div className="card mt-6 overflow-x-auto">
        <table className="admin-table w-full">
          <thead><tr><th>Pedido</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Pagamento</th><th>Status</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="text-mist">Nenhum pedido ainda.</td></tr>}
            {rows.map((o) => (
              <tr key={o.id}>
                <td><p>#{o.id.slice(0, 8)}</p><p className="text-xs text-mist">{o.createdAt.toLocaleString("pt-BR")}</p></td>
                <td><p>{o.user.name}</p><p className="text-xs text-mist">{o.user.email}</p></td>
                <td className="text-mist">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</td>
                <td className="text-gold-soft">{brl(o.totalCents)}</td>
                <td className="text-xs text-mist">{o.paymentProvider ?? "—"}</td>
                <td>
                  <form action={setOrderStatusAction} className="flex gap-2">
                    <input type="hidden" name="id" value={o.id} />
                    <select name="status" defaultValue={o.status} className="input !w-auto !py-1">
                      {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <button className="text-sm text-gold">ok</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
