// xconscience — modelo de dados (PostgreSQL via Drizzle ORM)
import { relations, sql } from "drizzle-orm";
import { boolean, index, integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/** Membros. role: "MEMBER" | "ADMIN" */
export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("MEMBER"),
  acceptedManifesto: boolean("accepted_manifesto").notNull().default(false),
  createdAt: createdAt(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

/** Assuntos (trilhas) da expansão da consciência */
export const topics = pgTable("topics", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  /** Palavras-chave separadas por vírgula — usadas na classificação automática */
  keywords: text("keywords").notNull(),
  icon: text("icon").notNull().default("✦"),
  order: integer("order").notNull().default(0),
  createdAt: createdAt(),
});

/**
 * Aspectos (subtemas) de um assunto. Ex.: Paranormal → EQM, projeção astral, mediunidade…
 * keywords: palavras que identificam o aspecto no título/descrição/tags (classificação).
 * queries: buscas que a varredura do YouTube faz para este aspecto (uma por linha).
 * A classificação de cada vídeo é feita pelo conteúdo — nunca pela busca que o encontrou.
 */
export const aspects = pgTable("aspects", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  keywords: text("keywords").notNull().default(""),
  queries: text("queries").notNull().default(""),
  active: boolean("active").notNull().default(true),
  order: integer("order").notNull().default(0),
  /** Última vez que a varredura buscou este aspecto (a varredura começa pelos mais antigos) */
  lastSweptAt: timestamp("last_swept_at", { withTimezone: true }),
  topicId: text("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
});

/**
 * Fontes da coleta automática.
 * type: "RSS" | "YOUTUBE_CHANNEL" | "YOUTUBE_SEARCH" | "YOUTUBE_SWEEP" | "GUTENBERG" | "OPENLIBRARY"
 * value: URL do feed, channel_id do YouTube, termo de busca ou (varredura) limite de buscas por execução
 */
export const sources = pgTable("sources", {
  id: id(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  value: text("value").notNull(),
  active: boolean("active").notNull().default(true),
  /** Fontes confiáveis publicam direto, sem passar pela fila de curadoria */
  autoApprove: boolean("auto_approve").notNull().default(false),
  lastRunAt: timestamp("last_run_at", { withTimezone: true }),
  lastError: text("last_error"),
  topicId: text("topic_id").references(() => topics.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

/**
 * Conteúdos coletados/curados.
 * type: "ARTICLE" | "EBOOK" | "VIDEO" — status: "PENDING" | "APPROVED" | "REJECTED"
 */
export const contents = pgTable(
  "contents",
  {
    id: id(),
    type: text("type").notNull(),
    title: text("title").notNull(),
    url: text("url").notNull().unique(),
    summary: text("summary").notNull().default(""),
    imageUrl: text("image_url"),
    author: text("author"),
    sourceName: text("source_name"),
    language: text("language"),
    externalId: text("external_id"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    /** Restrito = exige cadastro para acesso completo */
    restricted: boolean("restricted").notNull().default(true),
    status: text("status").notNull().default("PENDING"),
    /** Relevância calculada na coleta (0–100) */
    score: integer("score").notNull().default(0),
    views: integer("views").notNull().default(0),
    topicId: text("topic_id").references(() => topics.id, { onDelete: "set null" }),
    aspectId: text("aspect_id").references(() => aspects.id, { onDelete: "set null" }),
    sourceId: text("source_id").references(() => sources.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("contents_status_type_idx").on(t.status, t.type),
    index("contents_topic_idx").on(t.topicId),
    index("contents_aspect_idx").on(t.aspectId),
  ],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    contentId: text("content_id")
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.contentId] })],
);

export const collectorRuns = pgTable("collector_runs", {
  id: id(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  found: integer("found").notNull().default(0),
  created: integer("created").notNull().default(0),
  errors: integer("errors").notNull().default(0),
  log: text("log").notNull().default(""),
});

// ---------------- Loja ----------------

export const products = pgTable("products", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull().default("Geral"),
  priceCents: integer("price_cents").notNull(),
  imageUrl: text("image_url"),
  stock: integer("stock").notNull().default(0),
  /** Produto digital não controla estoque */
  digital: boolean("digital").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

/** Produtos ligados a assuntos: é assim que cada trilha e cada conteúdo indicam a loja certa */
export const productTopics = pgTable(
  "product_topics",
  {
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    topicId: text("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.topicId] })],
);

/** status: "PENDING" | "PAID" | "CANCELED" */
export const orders = pgTable("orders", {
  id: id(),
  status: text("status").notNull().default("PENDING"),
  totalCents: integer("total_cents").notNull(),
  paymentProvider: text("payment_provider"),
  paymentRef: text("payment_ref"),
  checkoutUrl: text("checkout_url"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => sql`now()`),
});

export const orderItems = pgTable("order_items", {
  id: id(),
  quantity: integer("quantity").notNull(),
  priceCents: integer("price_cents").notNull(),
  name: text("name").notNull(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
});

// ---------------- Relações ----------------

export const topicsRelations = relations(topics, ({ many }) => ({
  contents: many(contents),
  sources: many(sources),
  aspects: many(aspects),
  products: many(productTopics),
}));
export const aspectsRelations = relations(aspects, ({ one, many }) => ({
  topic: one(topics, { fields: [aspects.topicId], references: [topics.id] }),
  contents: many(contents),
}));
export const productTopicsRelations = relations(productTopics, ({ one }) => ({
  product: one(products, { fields: [productTopics.productId], references: [products.id] }),
  topic: one(topics, { fields: [productTopics.topicId], references: [topics.id] }),
}));
export const productsRelations = relations(products, ({ many }) => ({ topics: many(productTopics) }));
export const sourcesRelations = relations(sources, ({ one, many }) => ({
  topic: one(topics, { fields: [sources.topicId], references: [topics.id] }),
  contents: many(contents),
}));
export const contentsRelations = relations(contents, ({ one, many }) => ({
  topic: one(topics, { fields: [contents.topicId], references: [topics.id] }),
  aspect: one(aspects, { fields: [contents.aspectId], references: [aspects.id] }),
  source: one(sources, { fields: [contents.sourceId], references: [sources.id] }),
  favorites: many(favorites),
}));
export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, { fields: [favorites.userId], references: [users.id] }),
  content: one(contents, { fields: [favorites.contentId], references: [contents.id] }),
}));
export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  items: many(orderItems),
}));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));
export const usersRelations = relations(users, ({ many }) => ({ favorites: many(favorites), orders: many(orders) }));

export type Content = typeof contents.$inferSelect;
export type Topic = typeof topics.$inferSelect;
export type Aspect = typeof aspects.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Source = typeof sources.$inferSelect;
