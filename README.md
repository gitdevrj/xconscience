# xconscience

Portal de expansão da consciência: coleta automaticamente **artigos, eBooks e vídeos do YouTube**, organiza por assunto, passa por curadoria e libera o conteúdo completo para membros cadastrados. Inclui **loja** com checkout via Mercado Pago.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind 4 · Drizzle ORM · PostgreSQL (PGlite embutido no dev) · sessão JWT (jose + bcrypt)

## Rodar localmente

```bash
npm install
cp .env.example .env      # ajuste ADMIN_EMAIL e SEED_ADMIN_PASSWORD
npm run db:setup          # cria as tabelas + assuntos, fontes, clássicos e produtos
npm run collect           # primeira coleta (com o servidor parado, por causa do PGlite)
npm run dev               # http://localhost:3000
```

Entre com o ADMIN_EMAIL para acessar `/admin`.

## Funcionalidades

- **Cadastro/login** com aceite do manifesto. Conteúdo marcado como restrito só abre para membros.
- **Modelo de negócio:** o conteúdo atrai o público; cada trilha e cada conteúdo mostram a vitrine *Para levar à prática* com os produtos ligados ao tema (configure em `/admin/produtos`).
- **Temas e aspectos** (`src/db/taxonomy.ts`, editáveis em `/admin/temas`): 9 temas, 36 aspectos. Ex.: *Paranormal & Experiências* → quase-morte, projeção astral, mediunidade, reencarnação, aparições, ufologia, percepção extrassensorial, sonhos lúcidos.
- **Varredura temática do YouTube** (`YOUTUBE_API_KEY`): roda as buscas de todos os aspectos em rodízio (os menos recentes primeiro, até 30 buscas por execução para caber na cota de 10.000 unidades/dia), junta e deduplica os vídeos, completa com tags, duração e audiência e descarta Shorts e transmissões ao vivo.
- **Classificação pelo conteúdo** (`src/lib/collector/classify.ts`): cada item vai para o tema e o aspecto cujas palavras-chave aparecem no título (peso 3), nas tags (2) e na descrição (1) — **independentemente da busca, canal ou feed que o trouxe**. A origem só é usada quando nada casa. Confira com `npm run check:classify`.
- **Relevância 0–100**: aderência ao tema, descrição, recência, audiência (visualizações e curtidas) e penalidade para caça-clique (`VOCÊ NÃO VAI ACREDITAR!!`, títulos em caixa alta).
- **Outras fontes**: feeds RSS, canais do YouTube (sem chave), Projeto Gutenberg e Open Library — todas classificadas por tema e aspecto.
- **Curadoria** (`/admin/conteudos`): fila de aprovação, troca de assunto, define se o conteúdo é só para membros.
- **Fontes** (`/admin/fontes`): adicione, pause ou colete por fonte.
- **Assuntos, biblioteca com busca, favoritos, área de membros.**
- **Loja**: carrinho, pedidos, Mercado Pago Checkout Pro + webhook (`/api/webhooks/mercadopago`). Sem token, o pedido fica pendente para pagamento via PIX/manual.

## Produção

1. Crie um Postgres (Neon, Supabase, Vercel Postgres) e defina `DATABASE_URL`.
2. Defina `AUTH_SECRET`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL` e, se quiser, `MERCADOPAGO_ACCESS_TOKEN` e `YOUTUBE_API_KEY`.
3. `npm run db:setup` apontando para o banco de produção.
4. Na Vercel, o `vercel.json` agenda a coleta diária em `/api/cron/collect`.

Ao mudar o schema (`src/db/schema.ts`): `npm run db:generate` e depois `npm run db:migrate`.
