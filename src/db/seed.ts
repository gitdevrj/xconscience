/* Popula o banco com assuntos, fontes de coleta, obras clássicas e produtos de exemplo.
      Rode: npm run db:seed  (idempotente — pode rodar mais de uma vez) */
import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { db } from "./index";
import {
  aspects as aspectsT,
  contents,
  productTopics,
  products as productsT,
  sources as sourcesT,
  topics as topicsT,
  users,
} from "./schema";
import { PRODUCT_TOPICS, TAXONOMY } from "./taxonomy";

// Temas e aspectos vivem em ./taxonomy.ts
const topics = TAXONOMY;

// Fontes iniciais (o administrador pode editar/desativar em /admin/fontes)
const sources: { name: string; type: string; value: string; topic?: string; autoApprove?: boolean }[] = [
  { name: "Aeon", type: "RSS", value: "https://aeon.co/feed.rss", topic: "filosofia" },
  { name: "Psyche", type: "RSS", value: "https://psyche.co/feed", topic: "autoconhecimento" },
  { name: "Quanta Magazine", type: "RSS", value: "https://www.quantamagazine.org/feed/", topic: "ciencia-e-cosmos" },
  { name: "Big Think", type: "RSS", value: "https://bigthink.com/feed/", topic: "consciencia-e-mente" },
  { name: "Greater Good (Berkeley)", type: "RSS", value: "https://greatergood.berkeley.edu/site/rss/articles", topic: "autoconhecimento" },
  { name: "Neuroscience News", type: "RSS", value: "https://neurosciencenews.com/feed/", topic: "neurociencia" },
  { name: "Lion's Roar", type: "RSS", value: "https://www.lionsroar.com/feed/", topic: "espiritualidade-e-tradicoes" },
  { name: "Tricycle", type: "RSS", value: "https://tricycle.org/feed/", topic: "meditacao-e-praticas" },
  { name: "TED (YouTube)", type: "YOUTUBE_CHANNEL", value: "UCAuUUnT6oDeKwE6v1NGQxug", topic: "consciencia-e-mente" },
  { name: "Big Think (YouTube)", type: "YOUTUBE_CHANNEL", value: "UCvQECJukTDE2i6aCoMnS-Vg", topic: "consciencia-e-mente" },
  // Varredura temática: as buscas vêm dos aspectos de cada tema (valor = máximo de buscas por execução)
  { name: "Varredura temática do YouTube", type: "YOUTUBE_SWEEP", value: "30" },
  { name: "Gutenberg: meditação", type: "GUTENBERG", value: "meditation", topic: "meditacao-e-praticas", autoApprove: true },
  { name: "Gutenberg: filosofia estoica", type: "GUTENBERG", value: "stoic", topic: "filosofia", autoApprove: true },
  { name: "Gutenberg: misticismo", type: "GUTENBERG", value: "mysticism", topic: "espiritualidade-e-tradicoes", autoApprove: true },
  { name: "Gutenberg: psicologia", type: "GUTENBERG", value: "psychology", topic: "autoconhecimento", autoApprove: true },
  { name: "Open Library: consciência", type: "OPENLIBRARY", value: "consciousness", topic: "consciencia-e-mente" },
  { name: "Open Library: mitologia", type: "OPENLIBRARY", value: "mythology", topic: "historia-e-civilizacoes" },
];

// Clássicos em domínio público (Projeto Gutenberg) para a biblioteca já nascer com conteúdo
const classics = [
  { id: 2680, title: "Meditations", author: "Marcus Aurelius", topic: "filosofia", free: true,
    summary: "As reflexões pessoais do imperador romano sobre virtude, impermanência e domínio de si — um pilar do estoicismo." },
  { id: 216, title: "Tao Te Ching", author: "Lao Tzu", topic: "espiritualidade-e-tradicoes", free: true,
    summary: "O texto fundador do taoísmo: 81 poemas curtos sobre o Tao, o não-agir e a harmonia com o fluxo da vida." },
  { id: 2500, title: "Siddhartha", author: "Hermann Hesse", topic: "espiritualidade-e-tradicoes",
    summary: "Romance sobre a busca de um jovem indiano pela iluminação, entre o ascetismo, o mundo e o rio." },
  { id: 621, title: "The Varieties of Religious Experience", author: "William James", topic: "consciencia-e-mente",
    summary: "Estudo clássico da psicologia sobre experiências místicas, conversão e estados ampliados de consciência." },
  { id: 2388, title: "The Bhagavad Gita", author: "Edwin Arnold (trad.)", topic: "espiritualidade-e-tradicoes",
    summary: "Diálogo entre Arjuna e Krishna sobre dever, ação desapegada e a natureza do Ser." },
  { id: 1998, title: "Thus Spake Zarathustra", author: "Friedrich Nietzsche", topic: "filosofia",
    summary: "A obra poética de Nietzsche sobre a superação de si, o eterno retorno e a criação de novos valores." },
];

const products = [
  { slug: "diario-de-autoconhecimento", name: "Diário de Autoconhecimento", category: "Papelaria", priceCents: 6990, stock: 50,
    description: "Diário guiado com 120 perguntas de reflexão, espaço para registros de meditação e práticas semanais." },
  { slug: "almofada-de-meditacao-zafu", name: "Almofada de Meditação (Zafu)", category: "Meditação", priceCents: 18990, stock: 20,
    description: "Almofada redonda com enchimento de trigo sarraceno e capa removível de algodão. Postura estável para longas práticas." },
  { slug: "tigela-tibetana", name: "Tigela Tibetana 12 cm", category: "Meditação", priceCents: 24900, stock: 10,
    description: "Tigela de metal martelada à mão com baqueta e almofada. Som longo e envolvente para início e fim das práticas." },
  { slug: "incenso-natural-kit", name: "Kit Incenso Natural (6 aromas)", category: "Ambiente", priceCents: 4590, stock: 80,
    description: "Incensos artesanais de resinas e ervas, sem carvão e sem aromatizantes sintéticos." },
  { slug: "curso-fundamentos-da-meditacao", name: "Curso: Fundamentos da Meditação", category: "Cursos digitais", priceCents: 19700, stock: 0, digital: true,
    description: "8 módulos em vídeo com práticas guiadas, da respiração à atenção aberta. Acesso vitalício na área de membros." },
  { slug: "ebook-mapa-da-consciencia", name: "eBook: Mapa da Consciência", category: "eBooks", priceCents: 2990, stock: 0, digital: true,
    description: "Guia que organiza as principais teorias e tradições sobre a consciência em um mapa de estudo progressivo." },
];

async function main() {
  const topicIds: Record<string, string> = {};
  let aspectCount = 0;
  for (const [i, { aspects, ...t }] of topics.entries()) {
    const [row] = await db
      .insert(topicsT)
      .values({ ...t, order: i })
      .onConflictDoUpdate({
        target: topicsT.slug,
        set: { name: t.name, description: t.description, keywords: t.keywords, icon: t.icon, order: i },
      })
      .returning({ id: topicsT.id });
    topicIds[t.slug] = row.id;

    // Aspectos: nome/descrição/ordem seguem o código; palavras-chave e buscas, depois de criadas,
    // pertencem ao painel (/admin/temas) e não são sobrescritas por um novo seed.
    for (const [j, a] of aspects.entries()) {
      await db
        .insert(aspectsT)
        .values({ ...a, queries: a.queries.join("\n"), topicId: row.id, order: j })
        .onConflictDoUpdate({
          target: aspectsT.slug,
          set: { name: a.name, description: a.description, topicId: row.id, order: j },
        });
      aspectCount++;
    }
  }

  for (const s of sources) {
    const exists = await db.query.sources.findFirst({
      where: and(eq(sourcesT.type, s.type), eq(sourcesT.value, s.value)),
    });
    if (!exists) {
      await db.insert(sourcesT).values({
        name: s.name,
        type: s.type,
        value: s.value,
        autoApprove: s.autoApprove ?? false,
        topicId: s.topic ? topicIds[s.topic] : null,
      });
    }
  }

  for (const b of classics) {
    await db
      .insert(contents)
      .values({
        type: "EBOOK",
        title: b.title,
        url: `https://www.gutenberg.org/ebooks/${b.id}`,
        author: b.author,
        summary: b.summary,
        imageUrl: `https://www.gutenberg.org/cache/epub/${b.id}/pg${b.id}.cover.medium.jpg`,
        sourceName: "Projeto Gutenberg",
        externalId: `gutenberg:${b.id}`,
        topicId: topicIds[b.topic],
        status: "APPROVED",
        restricted: !b.free,
        score: 90,
      })
      .onConflictDoNothing({ target: contents.url });
  }

  for (const p of products) {
    await db.insert(productsT).values(p).onConflictDoNothing({ target: productsT.slug });
    const product = await db.query.products.findFirst({ where: eq(productsT.slug, p.slug) });
    const links = (PRODUCT_TOPICS[p.slug] ?? []).filter((slug) => topicIds[slug]);
    if (product && links.length) {
      await db
        .insert(productTopics)
        .values(links.map((slug) => ({ productId: product.id, topicId: topicIds[slug] })))
        .onConflictDoNothing();
    }
  }

  // Admin inicial opcional: defina ADMIN_EMAIL e SEED_ADMIN_PASSWORD
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const adminPass = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPass) {
    await db
      .insert(users)
      .values({
        name: "Administrador",
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPass, 12),
        role: "ADMIN",
        acceptedManifesto: true,
      })
      .onConflictDoUpdate({ target: users.email, set: { role: "ADMIN" } });
    console.log(`Admin pronto: ${adminEmail}`);
  }

  console.log(`Seed ok: ${topics.length} assuntos, ${aspectCount} aspectos, ${sources.length} fontes, ${classics.length} clássicos, ${products.length} produtos.`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
