"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { contents, favorites, orderItems, orders, products, users } from "@/db/schema";
import { checkPassword, endSession, getSession, hashPassword, startSession } from "@/lib/auth";
import { createMercadoPagoCheckout } from "@/lib/payments/mercadopago";

export type FormState = { error?: string; ok?: string } | undefined;

function safeNext(next: FormDataEntryValue | null) {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/membros";
}

// ---------------- Cadastro / login ----------------

const registerSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome"),
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  password: z.string().min(8, "A senha precisa ter ao menos 8 caracteres"),
  manifesto: z.literal("on", { message: "É preciso aceitar o manifesto para entrar" }),
});

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, password } = parsed.data;

  const exists = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (exists) return { error: "Este e-mail já está cadastrado. Faça login." };

  const isAdmin = !!process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL.toLowerCase() === email;
  const [user] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash: await hashPassword(password),
      role: isAdmin ? "ADMIN" : "MEMBER",
      acceptedManifesto: true,
      lastLoginAt: new Date(),
    })
    .returning();
  await startSession(user);
  redirect(safeNext(form.get("next")));
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    return { error: "E-mail ou senha incorretos." };
  }
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
  await startSession(user);
  redirect(safeNext(form.get("next")));
}

export async function logoutAction() {
  await endSession();
  redirect("/");
}

// ---------------- Favoritos ----------------

export async function toggleFavoriteAction(form: FormData) {
  const session = await getSession();
  if (!session) redirect("/entrar");
  const contentId = String(form.get("contentId"));
  const where = and(eq(favorites.userId, session.sub), eq(favorites.contentId, contentId));
  const existing = await db.query.favorites.findFirst({ where });
  if (existing) await db.delete(favorites).where(where);
  else await db.insert(favorites).values({ userId: session.sub, contentId }).onConflictDoNothing();
  revalidatePath(`/conteudo/${contentId}`);
  revalidatePath("/conta");
}

export async function registerViewAction(contentId: string) {
  await db
    .update(contents)
    .set({ views: sql`${contents.views} + 1` })
    .where(eq(contents.id, contentId));
}

// ---------------- Checkout ----------------

const cartSchema = z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(20) })).min(1);

export async function checkoutAction(cartJson: string): Promise<{ error?: string; redirectTo?: string }> {
  const session = await getSession();
  if (!session) return { redirectTo: "/entrar?next=/carrinho" };

  const parsed = cartSchema.safeParse(JSON.parse(cartJson || "[]"));
  if (!parsed.success) return { error: "Carrinho inválido." };
  const cart = parsed.data;

  // Preços e estoque sempre vêm do banco, nunca do navegador
  const rows = await db
    .select()
    .from(products)
    .where(
      and(
        inArray(
          products.id,
          cart.map((c) => c.productId),
        ),
        eq(products.active, true),
      ),
    );
  const byId = new Map(rows.map((p) => [p.id, p]));
  const lines = [];
  for (const c of cart) {
    const p = byId.get(c.productId);
    if (!p) return { error: "Um dos produtos não está mais disponível." };
    if (!p.digital && p.stock < c.quantity) return { error: `Estoque insuficiente para "${p.name}".` };
    lines.push({ product: p, quantity: c.quantity });
  }
  const total = lines.reduce((s, l) => s + l.product.priceCents * l.quantity, 0);

  const [order] = await db
    .insert(orders)
    .values({ userId: session.sub, totalCents: total, status: "PENDING" })
    .returning();
  await db.insert(orderItems).values(
    lines.map((l) => ({
      orderId: order.id,
      productId: l.product.id,
      name: l.product.name,
      priceCents: l.product.priceCents,
      quantity: l.quantity,
    })),
  );

  const mp = await createMercadoPagoCheckout({
    orderId: order.id,
    payerEmail: session.email,
    items: lines.map((l) => ({ title: l.product.name, quantity: l.quantity, unitPriceCents: l.product.priceCents })),
  }).catch((e) => {
    console.error("Mercado Pago:", e);
    return null;
  });

  if (mp) {
    await db
      .update(orders)
      .set({ paymentProvider: "mercadopago", paymentRef: mp.preferenceId, checkoutUrl: mp.url })
      .where(eq(orders.id, order.id));
    return { redirectTo: mp.url };
  }
  await db.update(orders).set({ paymentProvider: "manual" }).where(eq(orders.id, order.id));
  return { redirectTo: `/checkout/pedido/${order.id}` };
}
