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

> **Banco local:** sem `DATABASE_URL`, o projeto usa o PGlite (Postgres embutido em `./.pglite`), que aceita **um processo por vez**. Não rode `npm run collect`, `db:*` ou `build` com o `npm run dev` aberto — use o botão **Coletar agora** no `/admin`. Prefere um Postgres de verdade? `docker compose up -d` e use `DATABASE_URL="postgres://xconscience:xconscience@localhost:5432/xconscience"`.

## Funcionalidades

- **Cadastro/login** com aceite do manifesto. Conteúdo marcado como restrito só abre para membros.
- **Coletor automático** (`src/lib/collector`): feeds RSS, canais do YouTube (sem chave), busca no YouTube (`YOUTUBE_API_KEY`), Projeto Gutenberg e Open Library. Ele classifica por palavras-chave do assunto, dá uma nota de relevância (0–100) e penaliza títulos sensacionalistas.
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
