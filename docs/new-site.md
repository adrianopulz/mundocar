# Checklist: novo site PulzLab + TuPanel

Este é o rascunho do futuro **skill** de criação de site. Ele vira skill depois que a integração com o TuPanel estiver validada aqui no Mundo Car. Até lá, ajuste este arquivo a cada aprendizado.

## 1. Pré-requisitos da máquina (global)

- [ ] `~/.npmrc` com o registry e o token do GitHub Packages.
- [ ] `GITHUB_TOKEN` exportado no shell.
- [ ] `npm view @adrianopulz/next-cms-core version` responde a versão.

Se alguma dessas linhas falhar, **pare e avise**. Sem token, a instalação dá 401 (detalhes em [setup.md](setup.md)).

## 2. Projeto

- [ ] `npx create-next-app@latest <nome>` (TypeScript, App Router, ESLint, sem `src/`, alias `@/*`).
- [ ] `.nvmrc` com a versão do Node e `nvm use`.
- [ ] `.npmrc` do projeto, cópia do bloco em [setup.md](setup.md).
- [ ] `npm install @adrianopulz/next-cms-core@latest`.
- [ ] Tailwind v4 via `@tailwindcss/turbopack`, sem PostCSS; `next.config.ts` base, também em [setup.md](setup.md).
- [ ] `.env.local` com `API_SITE_ENDPOINT` e `API_KEY`.
- [ ] `AGENTS.md`: seção do projeto acima dos blocos do Next + `CLAUDE.md` com `@AGENTS.md`.
- [ ] Copiar `docs/` e `scripts/seo-check.mjs` deste projeto e ajustar o que for específico.

## 3. Estrutura (ver [architecture.md](architecture.md))

- [ ] `data/site.ts`, `data/pages.ts`, `data/content.ts` com os tipos, que são o contrato com o TuPanel.
- [ ] `components/{layout,sections,ui,seo}`.
- [ ] `lib/seo.ts`: trocar constantes, subtipo do `LocalBusiness`, textos padrão.
- [ ] Tokens da marca em `app/globals.css` (`@theme`). Confira o contraste AA das cores de botão.
- [ ] Fontes via `next/font/google`, só os pesos usados, com `display: 'swap'`.
- [ ] Ícones: `app/icon1.svg`, `app/icon2.png`, `app/apple-icon.png` (remova o `favicon.ico` padrão).
- [ ] Logo sem fundo (PNG com alpha ou SVG) em `public/`.

## 4. SEO base (ver [seo.md](seo.md))

- [ ] `robots.ts`, `sitemap.ts` (`lastModified` fixo), `og-image.jpg` 1200×630.
- [ ] `buildMetadata` em todas as páginas; nenhum canonical no layout.
- [ ] JSON-LD do negócio + WebSite (`creator` → PulzLab) no layout; Breadcrumb e Product/FAQ quando houver.
- [ ] `npm run build` + `npm run seo:check` sem falhas.

## 5. Integração TuPanel (ver [tupanel.md](tupanel.md))

- [ ] Um node por página e um paragraph por seção, integrando seção a seção, com fallback estático.
- [ ] `lib/cms.ts` com `'use cache'` + `cacheTag` + `cacheLife`.
- [ ] `app/api/invalidate-cache/route.ts`.
- [ ] Domínio de imagens do TuPanel em `images.remotePatterns` (formato objeto).

## 6. Entrega

- [ ] Variáveis na Vercel: `API_SITE_ENDPOINT`, `API_KEY`, `GITHUB_TOKEN`.
- [ ] Pós-deploy: Search Console, Rich Results e PageSpeed ([seo.md](seo.md#pós-deploy-manual)).
