"use server";

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { contents, products, sources, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { runCollector } from "@/lib/collector";
import { slugify } from "@/lib/format";
import { setOrderStatus } from "@/lib/store/orders";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

// ---------- Coleta ----------
export async function runCollectorAction(form: FormData) {
  await requireAdmin();
  const sourceId = str(form, "sourceId") || undefined;
  await runCollector({ sourceId });
  revalidatePath("/admin", "layout");
}

// ---------- Curadoria ----------
export async function setContentStatusAction(form: FormData) {
  await requireAdmin();
  const ids = form.getAll("id").map(String).filter(Boolean);
  const status = str(form, "status");
  if (!ids.length || !["APPROVED", "REJECTED", "PENDING"].includes(status)) return;
  await db.update(contents).set({ status }).where(inArray(contents.id, ids));
  revalidatePath("/admin/conteudos");
  revalidatePath("/", "layout");
}

export async function updateContentAction(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const topicId = str(form, "topicId") || null;
  const restricted = form.get("restricted") === "on";
  await db.update(contents).set({ topicId, restricted }).where(eq(contents.id, id));
  revalidatePath("/admin/conteudos");
}

export async function deleteContentAction(form: FormData) {
  await requireAdmin();
  await db.delete(contents).where(eq(contents.id, str(form, "id")));
  revalidatePath("/admin/conteudos");
}

// ---------- Fontes ----------
export async function createSourceAction(form: FormData) {
  await requireAdmin();
  const name = str(form, "name");
  const type = str(form, "type");
  const value = str(form, "value");
  if (!name || !type || !value) return;
  await db.insert(sources).values({
    name,
    type,
    value,
    topicId: str(form, "topicId") || null,
    autoApprove: form.get("autoApprove") === "on",
  });
  revalidatePath("/admin/fontes");
}

export async function toggleSourceAction(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const field = str(form, "field");
  const s = await db.query.sources.findFirst({ where: eq(sources.id, id) });
  if (!s) return;
  if (field === "active") await db.update(sources).set({ active: !s.active }).where(eq(sources.id, id));
  if (field === "autoApprove") await db.update(sources).set({ autoApprove: !s.autoApprove }).where(eq(sources.id, id));
  revalidatePath("/admin/fontes");
}

export async function deleteSourceAction(form: FormData) {
  await requireAdmin();
  await db.delete(sources).where(eq(sources.id, str(form, "id")));
  revalidatePath("/admin/fontes");
}

// ---------- Produtos ----------
function toCents(v: string) {
  const n = Number(v.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export async function saveProductAction(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const data = {
    name: str(form, "name"),
    description: str(form, "description"),
    category: str(form, "category") || "Geral",
    priceCents: toCents(str(form, "price")),
    stock: Number(str(form, "stock")) || 0,
    imageUrl: str(form, "imageUrl") || null,
    digital: form.get("digital") === "on",
    active: form.get("active") === "on",
  };
  if (!data.name || data.priceCents <= 0) return;
  if (id) await db.update(products).set(data).where(eq(products.id, id));
  else {
    const base = slugify(data.name);
    const clash = await db.query.products.findFirst({ where: eq(products.slug, base) });
    await db.insert(products).values({ ...data, slug: clash ? `${base}-${Date.now().toString(36)}` : base });
  }
  revalidatePath("/admin/produtos");
  revalidatePath("/loja");
}

// ---------- Pedidos ----------
export async function setOrderStatusAction(form: FormData) {
  await requireAdmin();
  const status = str(form, "status");
  if (!["PENDING", "PAID", "CANCELED"].includes(status)) return;
  await setOrderStatus(str(form, "id"), status as "PENDING" | "PAID" | "CANCELED");
  revalidatePath("/admin", "layout");
}

// ---------- Usuários ----------
export async function setUserRoleAction(form: FormData) {
  const me = await requireAdmin();
  const id = str(form, "id");
  if (id === me.sub) return; // não remove o próprio acesso
  const role = str(form, "role") === "ADMIN" ? "ADMIN" : "MEMBER";
  await db.update(users).set({ role }).where(eq(users.id, id));
  revalidatePath("/admin/usuarios");
}
