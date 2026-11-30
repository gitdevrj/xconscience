/* Popula o banco com assuntos, fontes de coleta, obras clássicas e produtos de exemplo.
      Rode: npm run db:seed  (idempotente — pode rodar mais de uma vez) */
import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { closeDb, db } from "./index";
import { contents, products as productsT, sources as sourcesT, topics as topicsT, users } from "./schema";

const topics = [
  {
    slug: "consciencia-e-mente",
    name: "Consciência & Mente",
    icon: "◉",
    description: "O que é a consciência, de onde ela vem e como se expande. Teorias, experiências e investigações sobre a natureza da mente.",
    keywords: "consciência,consciencia,consciousness,mente,mind,awareness,percepção,perception,ego,self,qualia,panpsychism",
  },
  {
    slug: "meditacao-e-praticas",
    name: "Meditação & Práticas",
    icon: "◎",
    description: "Técnicas contemplativas, respiração, atenção plena e práticas que transformam a forma como percebemos a realidade.",
    keywords: "meditação,meditacao,meditation,mindfulness,atenção plena,respiração,breathwork,yoga,contemplative,contemplação,silence,silêncio",
  },
  {
    slug: "filosofia",
    name: "Filosofia",
    icon: "△",
    description: "As grandes perguntas — verdade, existência, ética e sentido — pelas tradições do Ocidente e do Oriente.",
    keywords: "filosofia,philosophy,stoic,estoicismo,stoicism,ética,ethics,metafísica,metaphysics,existencial,existential,plato,platão,nietzsche,epistemology,truth,verdade",
  },
  {
    slug: "espiritualidade-e-tradicoes",
    name: "Espiritualidade & Tradições",
    icon: "✦",
    description: "Sabedoria perene das tradições: budismo, taoísmo, vedanta, hermetismo, misticismo cristão e sufismo.",
    keywords: "espiritualidade,spirituality,spiritual,budismo,buddhism,buddhist,zen,tao,taoism,vedanta,hermetic,hermetismo,mystic,misticismo,sufi,gnostic,dharma,karma,sagrado,sacred",
  },
  {
    slug: "ciencia-e-cosmos",
    name: "Ciência & Cosmos",
    icon: "✷",
    description: "Física quântica, cosmologia e a fronteira da ciência sobre a natureza da realidade e do universo.",
    keywords: "quântica,quantum,física,physics,cosmos,cosmologia,cosmology,universe,universo,relativity,relatividade,spacetime,big bang,black hole,buraco negro,reality,realidade",
  },
  {
    slug: "neurociencia",
    name: "Neurociência",
    icon: "⌬",
    description: "Cérebro, comportamento e estados de consciência à luz da pesquisa científica.",
    keywords: "neurociência,neurociencia,neuroscience,cérebro,cerebro,brain,neuron,neurônio,neuroplasticity,neuroplasticidade,dopamine,sleep,sono,dream,sonho,psychedelic,psicodélico",
  },
  {
    slug: "autoconhecimento",
    name: "Autoconhecimento & Psicologia",
    icon: "◐",
    description: "Psicologia profunda, emoções, hábitos e o caminho de conhecer a si mesmo.",
    keywords: "autoconhecimento,self-knowledge,psicologia,psychology,jung,emoções,emotions,emotion,trauma,habit,hábito,wellbeing,bem-estar,purpose,propósito,shadow,sombra,happiness,felicidade",
  },
  {
    slug: "historia-e-civilizacoes",
    name: "História & Civilizações Antigas",
    icon: "⟁",
    description: "Civilizações antigas, mitologia, simbolismo e as origens do pensamento humano.",
    keywords: "história,historia,history,ancient,antiga,civilização,civilization,egito,egypt,mythology,mitologia,symbol,símbolo,archaeology,arqueologia,myth,mito",
  },
];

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
  { name: "YouTube: consciência", type: "YOUTUBE_SEARCH", value: "expansão da consciência palestra", topic: "consciencia-e-mente" },
  { name: "YouTube: meditação guiada", type: "YOUTUBE_SEARCH", value: "meditação guiada atenção plena", topic: "meditacao-e-praticas" },
  { name: "YouTube: física quântica", type: "YOUTUBE_SEARCH", value: "física quântica consciência documentário", topic: "ciencia-e-cosmos" },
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
  for (const [i, t] of topics.entries()) {
    const [row] = await db
      .insert(topicsT)
      .values({ ...t, order: i })
      .onConflictDoUpdate({
        target: topicsT.slug,
        set: { name: t.name, description: t.description, keywords: t.keywords, icon: t.icon, order: i },
      })
      .returning({ id: topicsT.id });
    topicIds[t.slug] = row.id;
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

  console.log(`Seed ok: ${topics.length} assuntos, ${sources.length} fontes, ${classics.length} clássicos, ${products.length} produtos.`);
}

main()
  .then(async () => {
    await closeDb();
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
