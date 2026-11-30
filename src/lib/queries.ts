import "server-only";
import { and, asc, count, desc, eq, ilike, inArray, isNotNull, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { aspects, contents, favorites, products, productTopics, topics } from "@/db/schema";

export type ContentWithTopic = typeof contents.$inferSelect & {
  topic: { slug: string; name: string; icon: string } | null;
  aspect: { slug: string; name: string } | null;
};

const withTopic = {
  topic: { columns: { slug: true, name: true, icon: true } },
  aspect: { columns: { slug: true, name: true } },
} as const;

export async function listTopics() {
  return db.query.topics.findMany({
    orderBy: [asc(topics.order)],
    with: { aspects: { where: eq(aspects.active, true), orderBy: [asc(aspects.order)] } },
  });
}

/** Quantos conteúdos publicados há em cada aspecto */
export async function aspectCounts() {
  const rows = await db
    .select({ aspectId: contents.aspectId, n: count() })
    .from(contents)
    .where(and(eq(contents.status, "APPROVED"), isNotNull(contents.aspectId)))
    .groupBy(contents.aspectId);
  return Object.fromEntries(rows.map((r) => [r.aspectId ?? "", Number(r.n)]));
}

export async function topicCounts() {
  const rows = await db
    .select({ topicId: contents.topicId, n: count() })
    .from(contents)
    .where(eq(contents.status, "APPROVED"))
    .groupBy(contents.topicId);
  return Object.fromEntries(rows.map((r) => [r.topicId ?? "", Number(r.n)]));
}

export async function listContents(opts: {
  type?: string;
  topicId?: string;
  aspectId?: string;
  q?: string;
  limit?: number;
  offset?: number;
  order?: "recent" | "relevance";
}): Promise<ContentWithTopic[]> {
  const where: SQL[] = [eq(contents.status, "APPROVED")];
  if (opts.type) where.push(eq(contents.type, opts.type));
  if (opts.topicId) where.push(eq(contents.topicId, opts.topicId));
  if (opts.aspectId) where.push(eq(contents.aspectId, opts.aspectId));
  if (opts.q) {
    const like = `%${opts.q}%`;
    where.push(or(ilike(contents.title, like), ilike(contents.summary, like), ilike(contents.author, like))!);
  }
  return db.query.contents.findMany({
    where: and(...where),
    with: withTopic,
    orderBy:
      opts.order === "relevance"
        ? [desc(contents.score), desc(contents.createdAt)]
        : [desc(contents.createdAt), desc(contents.score)],
    limit: opts.limit ?? 24,
    offset: opts.offset ?? 0,
  }) as Promise<ContentWithTopic[]>;
}

export async function getContent(id: string) {
  return db.query.contents.findFirst({
    where: eq(contents.id, id),
    with: withTopic,
  }) as Promise<ContentWithTopic | undefined>;
}

export async function userFavoriteIds(userId?: string) {
  if (!userId) return new Set<string>();
  const rows = await db.select({ id: favorites.contentId }).from(favorites).where(eq(favorites.userId, userId));
  return new Set(rows.map((r) => r.id));
}

export async function listProducts(category?: string) {
  return db.query.products.findMany({
    where: category ? and(eq(products.active, true), eq(products.category, category)) : eq(products.active, true),
    orderBy: [asc(products.category), asc(products.name)],
  });
}

/**
 * Produtos indicados para um tema (a ponte entre o conteúdo e a loja).
 * Sem produtos ligados ao tema, mostra os mais em conta da loja para não deixar a vitrine vazia.
 */
export async function productsForTopic(topicId: string | null | undefined, limit = 3) {
  if (topicId) {
    const linked = await db
      .select({ id: productTopics.productId })
      .from(productTopics)
      .where(eq(productTopics.topicId, topicId));
    if (linked.length) {
      return db.query.products.findMany({
        where: and(eq(products.active, true), inArray(products.id, linked.map((l) => l.id))),
        orderBy: [asc(products.priceCents)],
        limit,
      });
    }
  }
  return db.query.products.findMany({ where: eq(products.active, true), orderBy: [asc(products.priceCents)], limit });
}
