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
 * Fontes da coleta automática.
 * type: "RSS" | "YOUTUBE_CHANNEL" | "YOUTUBE_SEARCH" | "GUTENBERG" | "OPENLIBRARY"
 * value: URL do feed, channel_id do YouTube ou termo de busca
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
    sourceId: text("source_id").references(() => sources.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index("contents_status_type_idx").on(t.status, t.type), index("contents_topic_idx").on(t.topicId)],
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

export const topicsRelations = relations(topics, ({ many }) => ({ contents: many(contents), sources: many(sources) }));
export const sourcesRelations = relations(sources, ({ one, many }) => ({
  topic: one(topics, { fields: [sources.topicId], references: [topics.id] }),
  contents: many(contents),
}));
export const contentsRelations = relations(contents, ({ one, many }) => ({
  topic: one(topics, { fields: [contents.topicId], references: [topics.id] }),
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
export type Product = typeof products.$inferSelect;
export type Source = typeof sources.$inferSelect;
