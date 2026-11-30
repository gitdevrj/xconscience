import { CartView } from "@/components/cart";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Carrinho" };

export default async function Carrinho() {
  const session = await getSession();
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <h1 className="mb-8 font-display text-5xl">Carrinho</h1>
      <CartView signedIn={!!session} />
    </div>
  );
}
