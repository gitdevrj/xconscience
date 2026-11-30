"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition } from "react";
import { checkoutAction } from "@/app/actions";
import { brl } from "@/lib/format";

export type CartLine = { productId: string; slug: string; name: string; priceCents: number; quantity: number; digital: boolean };

type CartCtx = {
  lines: CartLine[];
  add: (l: Omit<CartLine, "quantity">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "xc_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = useCallback((next: CartLine[]) => {
    setLines(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      add: (l, qty = 1) => {
        const found = lines.find((x) => x.productId === l.productId);
        persist(
          found
            ? lines.map((x) => (x.productId === l.productId ? { ...x, quantity: Math.min(20, x.quantity + qty) } : x))
            : [...lines, { ...l, quantity: qty }],
        );
      },
      setQty: (id, qty) =>
        persist(qty <= 0 ? lines.filter((x) => x.productId !== id) : lines.map((x) => (x.productId === id ? { ...x, quantity: Math.min(20, qty) } : x))),
      clear: () => persist([]),
      count: lines.reduce((s, l) => s + l.quantity, 0),
      total: lines.reduce((s, l) => s + l.quantity * l.priceCents, 0),
    }),
    [lines, persist],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart fora do CartProvider");
  return c;
}

export function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/carrinho" className="relative text-mist hover:text-light" aria-label="Carrinho">
      <span className="text-sm">Carrinho</span>
      {count > 0 && (
        <span className="absolute -right-2 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-void">
          {count}
        </span>
      )}
    </Link>
  );
}

export function AddToCartButton({ product, disabled }: { product: Omit<CartLine, "quantity">; disabled?: boolean }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <button
      className="btn btn-primary"
      disabled={disabled}
      onClick={() => {
        add(product);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {disabled ? "Esgotado" : done ? "✓ Adicionado" : "Adicionar ao carrinho"}
    </button>
  );
}

export function CartView({ signedIn }: { signedIn: boolean }) {
  const { lines, setQty, total, clear } = useCart();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  if (!lines.length) {
    return (
      <div className="card p-10 text-center">
        <p className="text-mist">Seu carrinho está vazio.</p>
        <Link href="/loja" className="btn btn-primary mt-6">Ver a loja</Link>
      </div>
    );
  }

  function checkout() {
    setError(null);
    start(async () => {
      const r = await checkoutAction(JSON.stringify(lines.map((l) => ({ productId: l.productId, quantity: l.quantity }))));
      if (r.error) return setError(r.error);
      if (r.redirectTo) {
        if (!r.redirectTo.startsWith("/entrar")) clear();
        if (r.redirectTo.startsWith("http")) window.location.href = r.redirectTo;
        else router.push(r.redirectTo);
      }
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <ul className="card divide-y divide-line">
        {lines.map((l) => (
          <li key={l.productId} className="flex items-center gap-4 p-4">
            <div className="flex-1">
              <Link href={`/loja/${l.slug}`} className="font-medium hover:text-gold">{l.name}</Link>
              <p className="text-sm text-mist">{brl(l.priceCents)} {l.digital && "· digital"}</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn btn-ghost !px-3 !py-1" onClick={() => setQty(l.productId, l.quantity - 1)}>−</button>
              <span className="w-6 text-center">{l.quantity}</span>
              <button className="btn btn-ghost !px-3 !py-1" onClick={() => setQty(l.productId, l.quantity + 1)}>+</button>
            </div>
            <p className="w-24 text-right font-medium">{brl(l.priceCents * l.quantity)}</p>
          </li>
        ))}
      </ul>
      <aside className="card h-fit space-y-4 p-6">
        <div className="flex justify-between text-lg">
          <span>Total</span>
          <span className="font-display text-gold-soft">{brl(total)}</span>
        </div>
        {error && <p className="text-sm text-bad">{error}</p>}
        <button className="btn btn-primary w-full" onClick={checkout} disabled={pending}>
          {pending ? "Processando…" : signedIn ? "Finalizar compra" : "Entrar para finalizar"}
        </button>
        <p className="text-xs text-mist">Pagamento seguro via Mercado Pago (PIX, cartão ou boleto).</p>
      </aside>
    </div>
  );
}
