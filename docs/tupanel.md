# Integração com o TuPanel

## Modelo de conteúdo

| No TuPanel | No site |
|---|---|
| **Site / cliente** (dados globais) | `data/site.ts`: nome, telefone, WhatsApp, endereço, redes, horário, menu |
| **Node de página** (um por rota) | `data/pages.ts`: título, descrição, imagem e campos de SEO + a lista de seções da rota |
| **Paragraph** (um por seção do node) | um componente em `components/sections/` (Hero, ServicesGrid, PromoBanner…) |
| **Endpoint de produtos** (lista + detalhe) | `lib/catalog.ts`: `getProducts`, `getProduct(slug)` |

Partes fixas como Header, Footer e o carrinho podem continuar no código. O conteúdo principal vem do TuPanel.

## Como integrar uma seção

A migração vai **seção a seção**, sem big bang. O site continua no ar durante todo o processo.

1. Criar o tipo de Paragraph no TuPanel e preencher o node da página.
2. No site, converter o JSON do Paragraph para o **tipo que já existe** em `data/` (por exemplo, `HeroProps`). O componente não muda.
3. Trocar a fonte na página, por exemplo de `hero` (estático) para `getHero()` (TuPanel).
4. Se o TuPanel falhar ou a seção não existir, **cair para o dado estático** (opcional por seção) para o site não quebrar.
5. Rodar `npm run build` + `npm run seo:check` (o `<h1>`, os textos e o JSON-LD precisam continuar no HTML inicial).

Ordem prevista no Mundo Car:
1. Hero da Home;
2. demais seções da Home;
3. páginas internas;
4. produtos (endpoint próprio);
5. dados globais.

## Padrão de busca (Server Components + `use cache`)

A `getSiteData()` da lib usa `fetch` com `next: { revalidate, tags }`, opções que **não valem com `cacheComponents`**. No projeto, envolva a chamada numa função cacheada:

```ts
// lib/cms.ts
import { cacheLife, cacheTag } from 'next/cache';
import { getSiteData } from '@adrianopulz/next-cms-core/server';

export async function getCmsSite() {
  'use cache';
  cacheTag('site-data');   // mesma tag que o TuPanel manda invalidar
  cacheLife('hours');
  return getSiteData();
}
```

Os produtos seguem a mesma ideia em `lib/catalog.ts`. Use `cacheTag('products')` na lista e `cacheTag('product:<slug>')` no detalhe.

**As seções são renderizadas no servidor.** O `SiteProvider`/`useSiteData`/`ComponentMapper` da lib são client-side. Se usados para montar a página, como no pulzlab (`ClientHome`), todas as seções viram client components. Aqui, a página (server) lê os dados e escolhe o componente da seção, com um mapa `tipo do paragraph → componente` dentro de `components/sections/`. O `SiteProvider` só se justifica se uma ilha client realmente precisar de dados globais.

> Candidato para a lib: exportar um mapper server-side, com registro de seções, para os próximos sites.

## Invalidação de cache (webhook)

```ts
// app/api/invalidate-cache/route.ts
import { invalidateCacheHandler } from '@adrianopulz/next-cms-core/server';
export async function POST(request: Request) {
  return invalidateCacheHandler(request); // valida X-TuPanel-Key contra API_KEY
}
```

O TuPanel faz um `POST` com `{ "tags": [...], "paths": [...] }`. O `robots.ts` já bloqueia `/api/`.

## SEO vindo do CMS

- Cada node de página deve ter campos de **SEO title** (50–60 caracteres) e **meta description** (140–160 caracteres), mapeados para `seoTitle` / `seoDescription` em `PageMeta`. Sem eles, use `metaDescription()` em `lib/seo.ts` para gerar a descrição a partir do texto.
- Imagens precisam de **alt** no TuPanel.
- Produtos: o `changed` / `updated` do node vira `lastModified` no `sitemap.ts`. Preço só entra no JSON-LD se estiver visível na página.
- Domínio das imagens do TuPanel: adicionar em `images.remotePatterns` (formato objeto, ver [setup.md](setup.md)).

## A confirmar com a API

- [ ] Formato do JSON do endpoint do site (como vêm os nodes e os paragraphs: `components`? `type`?).
- [ ] Endpoint de produtos: URL, paginação, campos (preço opcional, categorias, galeria, specs), slug.
- [ ] Payload do webhook de invalidação enviado pelo TuPanel (tags usadas).
