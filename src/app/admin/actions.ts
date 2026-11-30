"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { aspects, contents, orders, products, productTopics, sources, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { runCollector } from "@/lib/collector";
import { slugify } from "@/lib/format";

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

/** classification = "t:<temaId>" (tema sem aspecto), "a:<aspectoId>" (o tema vem junto) ou vazio */
export async function updateContentAction(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const [kind, ref] = str(form, "classification").split(":");
  let topicId: string | null = null;
  let aspectId: string | null = null;
  if (kind === "a" && ref) {
    const a = await db.query.aspects.findFirst({ where: eq(aspects.id, ref) });
    if (a) [topicId, aspectId] = [a.topicId, a.id];
  } else if (kind === "t" && ref) topicId = ref;
  const restricted = form.get("restricted") === "on";
  await db.update(contents).set({ topicId, aspectId, restricted }).where(eq(contents.id, id));
  revalidatePath("/admin/conteudos");
}

export async function deleteContentAction(form: FormData) {
  await requireAdmin();
  await db.delete(contents).where(eq(contents.id, str(form, "id")));
  revalidatePath("/admin/conteudos");
}

// ---------- Temas, aspectos e varredura ----------
function aspectData(form: FormData) {
  return {
    name: str(form, "name"),
    description: str(form, "description"),
    keywords: str(form, "keywords")
      .split(/[,\n]/)
      .map((k) => k.trim())
      .filter(Boolean)
      .join(","),
    queries: str(form, "queries")
      .split("\n")
      .map((q) => q.trim())
      .filter(Boolean)
      .join("\n"),
    active: form.get("active") === "on",
  };
}

export async function saveAspectAction(form: FormData) {
  await requireAdmin();
  const data = aspectData(form);
  if (!data.name) return;
  await db.update(aspects).set(data).where(eq(aspects.id, str(form, "id")));
  revalidatePath("/admin/temas");
  revalidatePath("/", "layout");
}

export async function createAspectAction(form: FormData) {
  await requireAdmin();
  const topicId = str(form, "topicId");
  const data = aspectData(form);
  if (!topicId || !data.name) return;
  const base = slugify(data.name);
  const clash = await db.query.aspects.findFirst({ where: eq(aspects.slug, base) });
  const siblings = await db.select({ id: aspects.id }).from(aspects).where(eq(aspects.topicId, topicId));
  await db.insert(aspects).values({
    ...data,
    active: true,
    topicId,
    order: siblings.length,
    slug: clash ? `${base}-${Date.now().toString(36)}` : base,
  });
  revalidatePath("/admin/temas");
  revalidatePath("/", "layout");
}

export async function deleteAspectAction(form: FormData) {
  await requireAdmin();
  // Os conteúdos do aspecto continuam no tema (aspect_id vira nulo)
  await db.delete(aspects).where(eq(aspects.id, str(form, "id")));
  revalidatePath("/admin/temas");
  revalidatePath("/", "layout");
}

/** Roda só a varredura temática do YouTube (todas as fontes YOUTUBE_SWEEP ativas) */
export async function runSweepAction() {
  await requireAdmin();
  const sweeps = await db
    .select({ id: sources.id })
    .from(sources)
    .where(and(eq(sources.type, "YOUTUBE_SWEEP"), eq(sources.active, true)));
  for (const s of sweeps) await runCollector({ sourceId: s.id });
  revalidatePath("/admin", "layout");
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
  let productId = id;
  if (id) await db.update(products).set(data).where(eq(products.id, id));
  else {
    const base = slugify(data.name);
    const clash = await db.query.products.findFirst({ where: eq(products.slug, base) });
    const [row] = await db
      .insert(products)
      .values({ ...data, slug: clash ? `${base}-${Date.now().toString(36)}` : base })
      .returning({ id: products.id });
    productId = row.id;
  }
  // Temas em que o produto é indicado (vitrine "Para levar à prática")
  const topicIds = form.getAll("topicIds").map(String).filter(Boolean);
  await db.delete(productTopics).where(eq(productTopics.productId, productId));
  if (topicIds.length) await db.insert(productTopics).values(topicIds.map((topicId) => ({ productId, topicId })));
  revalidatePath("/admin/produtos");
  revalidatePath("/loja");
}

// ---------- Pedidos ----------
export async function setOrderStatusAction(form: FormData) {
  await requireAdmin();
  const status = str(form, "status");
  if (!["PENDING", "PAID", "CANCELED"].includes(status)) return;
  await db.update(orders).set({ status }).where(eq(orders.id, str(form, "id")));
  revalidatePath("/admin/pedidos");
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
