# Mundo Car — site PulzLab + TuPanel

Site institucional e catálogo da **Mundo Car Equipamientos** (accesorios, multimedia, LED y estética automotriz — Encarnación, Paraguay). Projeto **piloto** do padrão de sites PulzLab conectados ao CMS **TuPanel**: a estrutura e as regras daqui servem de base para os próximos sites.

## Leia antes de mudar algo

| Tema | Documento |
|---|---|
| Ambiente, Node, pacote privado, variáveis, comandos | [docs/setup.md](docs/setup.md) |
| Pastas, convenções, Next 16 + `cacheComponents`, design system | [docs/architecture.md](docs/architecture.md) |
| Modelo TuPanel (node por página, paragraph por seção, produtos) e como integrar | [docs/tupanel.md](docs/tupanel.md) |
| Regras de SEO e Definition of Done | [docs/seo.md](docs/seo.md) |
| Site novo neste padrão (skill `pulzlab-new-site`) | [docs/new-site.md](docs/new-site.md) |

## Regras essenciais

- **Next 16 com `cacheComponents`**: dados são dinâmicos por padrão — cache explícito com `'use cache'` + `cacheLife`/`cacheTag`. Consulte `node_modules/next/dist/docs/` antes de usar uma API.
- **Server Components por padrão**; `'use client'` só para ilhas interativas (menu, carrinho, filtros, galeria). Componentes de seção recebem dados por props e não buscam nada.
- **Tipos em `data/*` são o contrato** com o TuPanel. Ao integrar, adapte o JSON para o tipo existente — o componente não muda. Pontos de troca: `lib/catalog.ts` + `lib/products-api.ts` (produtos), `data/pages.ts` (páginas/SEO), `data/content.ts` (seções), `data/site.ts` (globais).
- **SEO**: metadata só via `buildMetadata` (`lib/seo.ts`), nunca canonical no layout; 1 `<h1>` por página; JSON-LD via `<JsonLd>`. Toda mudança em páginas termina com `npm run build` + `npm run seo:check`.
- **Idioma**: textos do site em espanhol do Paraguai (voseo), preços em guaraníes (`formatGs`); comentários de código em inglês; docs em português.
- **Cores**: texto branco só sobre `brand-strong`/`brand-stronger`; sobre `cta` (verde) o texto é preto (contraste AA).
- **Imagens de produto** vêm de fornecedor com fundo branco: ficam em tile claro com `mix-blend-multiply`, não exigem PNG transparente.
- **Git**: não commitar `.env*`; commits só quando pedido, em branch (não na `main`).

## Estado atual

- Etapa 1 concluída: frontend estático completo (Home, Servicios, Productos + detalhe, Contacto), carrinho local → WhatsApp, SEO base.
- Etapa 2 (em andamento, meta: produção 100% via TuPanel): integração seção a seção via `lib/cms.ts`.
  - Já dinâmico: contatos globais e endereço (`client` → `getSiteContact`); título e descrição do cabeçalho de Servicios/Productos/Contacto (`getPage`); na Home: Hero, Trabajamos con (`cards`/work_with), Servicios más buscados, Trabajos recientes (bento), Productos destacados (`featured_products`); banner de oferta na Home e em Servicios (`product_banner`); lista de Servicios (`services_list`); catálogo paginado no servidor (20 por página, busca/categoria/ordem pela API) e páginas de produto (`lib/products-api.ts`, tag `products`).
  - Regra: com TuPanel configurado, ele é a fonte da verdade das seções integradas (paragraph ausente = seção some; TuPanel fora = build falha). Ver [docs/tupanel.md](docs/tupanel.md#fonte-da-verdade-seções-já-integradas).
  - Horário: `client.business_hours` (texto livre) → `contact.hours` (`lib/hours.ts`), também no JSON-LD.
  - Falta: campos de SEO e imagem nos nodes de página, deploy de produção.
  - Deploy: `coming-soon` (página de espera, descartável) no domínio; `dev` no netlify.app com `noindex` automático; `main` recebe a `dev` no lançamento ([docs/setup.md](docs/setup.md#6-deploy-netlify-e-página-de-espera)).
  - Webhook em `app/api/invalidate-cache`. A cada padrão novo, atualizar `docs/` e o skill `pulzlab-new-site` (modo "atualizar").
- Pendências do cliente: preços reais, textos dos serviços, fotos originais (arquivos `audi-q5-*`/`g700-*` são recortes de baixa resolução), logo vetorial.

<!-- Os blocos abaixo são mantidos pelo `next dev`: não editar à mão. -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
