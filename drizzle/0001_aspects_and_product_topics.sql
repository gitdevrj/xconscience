CREATE TABLE "aspects" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"keywords" text DEFAULT '' NOT NULL,
	"queries" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"last_swept_at" timestamp with time zone,
	"topic_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "aspects_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "product_topics" (
	"product_id" text NOT NULL,
	"topic_id" text NOT NULL,
	CONSTRAINT "product_topics_product_id_topic_id_pk" PRIMARY KEY("product_id","topic_id")
);
--> statement-breakpoint
ALTER TABLE "contents" ADD COLUMN "aspect_id" text;--> statement-breakpoint
ALTER TABLE "aspects" ADD CONSTRAINT "aspects_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_topics" ADD CONSTRAINT "product_topics_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_topics" ADD CONSTRAINT "product_topics_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contents" ADD CONSTRAINT "contents_aspect_id_aspects_id_fk" FOREIGN KEY ("aspect_id") REFERENCES "public"."aspects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contents_aspect_idx" ON "contents" USING btree ("aspect_id");