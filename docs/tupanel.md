# Integração com o TuPanel

## Modelo de conteúdo

| No TuPanel | No site |
|---|---|
| **Site / cliente** (dados globais) | `client` → `getSiteContact()` (telefone, WhatsApp, redes, e-mail, endereço), com fallback em `contact` de `data/site.ts`. Nome e menu continuam em `data/site.ts`. Horário: `client.business_hours` → `contact.hours` |
| **Node de página** (um por rota) | `data/pages.ts`: título, descrição, imagem e campos de SEO + a lista de seções da rota |
| **Paragraph** (um por seção do node) | um componente em `components/sections/` (Hero, ServicesGrid, PromoBanner…) |
| **Endpoints de produtos** (lista + detalhe) | `lib/products-api.ts` → `lib/catalog.ts`: `getProducts`, `getProduct(slug)` |

Partes fixas como Header, Footer e o carrinho podem continuar no código. O conteúdo principal vem do TuPanel.

## Como integrar uma seção

A migração vai **seção a seção**, sem big bang. O site continua no ar durante todo o processo.

1. Criar o tipo de Paragraph no TuPanel e preencher o node da página.
2. No site, converter o JSON do Paragraph para o **tipo que já existe** em `data/` (por exemplo, `HeroProps`). O componente não muda.
3. Trocar a fonte na página, por exemplo de `hero` (estático) para `getHero()` (TuPanel).
4. Aplicar a **regra da fonte da verdade** (abaixo): com TuPanel configurado, paragraph ausente = seção não aparece.

### Fonte da verdade (seções já integradas)

| Situação | O que o site mostra |
|---|---|
| Sem `TUPANEL_API_URL` (dev local, skill, demo) | Conteúdo estático de `data/*` |
| TuPanel configurado e respondendo | **Só o TuPanel.** Paragraph ausente ou sem item válido = a seção some (getter devolve `null` ou `[]`). Nunca mistura com o estático |
| TuPanel configurado e falhando | `getCmsSite()` lança erro: o build falha em vez de publicar conteúdo de demo, e o site no ar segue com a última cópia boa do cache |

- Seções ainda **não integradas** continuam estáticas até serem integradas ou removidas antes do go-live. No Mundo Car, todas as seções já estão integradas.
- Rótulos de design (eyebrow e destaques do Hero, botões "Consultar"/"Ver todos", título padrão quando o paragraph vem sem `title`) continuam no código: não são conteúdo.
- `client` e páginas são exceção: cada campo vazio cai para o valor de `data/site.ts`/`data/pages.ts`, porque são dados globais e estruturais, não seções.
- **Um `<h1>` por página mesmo sem seções:** sem o `hero`, a Home renderiza um `<h1 class="sr-only">` com o título de SEO.
5. Rodar `npm run build` + `npm run seo:check` (o `<h1>`, os textos e o JSON-LD precisam continuar no HTML inicial).

Ordem prevista no Mundo Car:
1. Hero da Home;
2. demais seções da Home;
3. páginas internas;
4. produtos (endpoint próprio);
5. ~~dados globais~~ (feito: contatos via `client`).

## Padrão de busca (Server Components + `use cache`)

A `getSiteData()` da lib usa `fetch` com `next: { revalidate: 3600, tags: ['site-data'] }` por padrão. Esse cache de fetch fica em `.next/cache/fetch-cache` e **sobrevive entre builds**: um build feito até 1h depois de outro sai com o conteúdo antigo do TuPanel. Por isso o projeto desliga esse cache (`revalidate: 0`) e cacheia só com `'use cache'`:

```ts
// lib/cms.ts (resumo)
export async function getCmsSite(): Promise<CmsSite | null> {
  'use cache';
  cacheTag('site-data');   // mesma tag que o TuPanel manda invalidar
  cacheLife('hours');
  if (!hasTupanel()) return null;  // sem TuPanel → getters usam o conteúdo estático (demo)
  // sem cache de fetch; erro sobe (build falha, site no ar mantém o cache)
  return (await getSiteData({ endpoint: tupanelApi('/site'), revalidate: 0 })) as CmsSite;
}
```

Os produtos seguem a mesma ideia em `lib/catalog.ts`, com a tag `products` (ver "Endpoints de produtos").

**As seções são renderizadas no servidor.** O `SiteProvider`/`useSiteData`/`ComponentMapper` da lib são client-side. Se usados para montar a página, como no pulzlab (`ClientHome`), todas as seções viram client components. Aqui, a página (server) lê os dados e escolhe o componente da seção, com um mapa `tipo do paragraph → componente` dentro de `components/sections/`. O `SiteProvider` só se justifica se uma ilha client realmente precisar de dados globais.

> Candidatos para a lib:
> - exportar um mapper server-side, com registro de seções, para os próximos sites;
> - trocar o padrão de `getSiteData` para não usar o cache de fetch (ou documentar `revalidate: 0`) em projetos com `cacheComponents`.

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

## Endpoint principal: `GET /api/site`

Os caminhos deste documento são relativos ao host; no código eles são montados a partir de `TUPANEL_API_URL` (que já inclui o `/api`) por `tupanelApi()` em `lib/tupanel.ts`. Nunca use `new URL('/x', base)`: ele descarta o `/api` da base.

> `client.phone` vem no formato local (`(975) 622211`), e `client.whatsapp` vem completo (`595975622211`). Isso é o padrão: o site monta o `+595` do telefone.

### Dados globais (`client`) → `getSiteContact()`

O layout chama `getSiteContact()` e passa o `contact` (tipo `SiteContact`) por props para Header, Footer, botão flutuante, carrinho e JSON-LD. As páginas fazem o mesmo para as seções com WhatsApp/telefone. Não há context: client components (menu, carrinho, catálogo) recebem `contact` como prop do server component pai. Normalização:

| Campo | Vem | Vira |
|---|---|---|
| `phone` | `(975) 622211` (local; aceita também `0975…` ou com `595`) | `phoneDisplay` `+595 (975) 622211`, `phoneE164` `+595975622211` |
| `whatsapp` | `595975622211` | `https://wa.me/595975622211` (`whatsappLink(contact, msg)`) |
| `facebook`, `instagram` | URL do perfil | URL sem query (no Facebook `profile.php` mantém só o `id`). Vazio = ícone escondido e fora do `sameAs` |
| `email` | `contato@dominio.com` | minúsculas; inválido = fallback (`null` = não aparece). Contacto (`mailto:`) e JSON-LD `email` |
| `address`, `city`, `region` | `Cerro Corá c/ Honorio González.`, `Encarnación`, `Itapúa` | `contact.address` (ponto final removido). Na tela: `addressLine()` → "Cerro Corá c/ Honorio González, Encarnación – Itapúa" (Contacto, Visítanos, rodapé). Mapa: `mapsQuery()` ("c/" vira "y"). JSON-LD `PostalAddress` e `areaServed` |
| `country` (ainda não vem) | ISO, `PY` | `address.country`; fallback `PY` / Paraguay |
| `latitude`, `longitude` | `-27.3337687`, `-55.8604458` (número ou texto) | `contact.geo`; inválido, fora da faixa ou 0,0 = fallback. Mapa com pino exato (`mapsQuery()` usa as coordenadas, `z=16`) e JSON-LD `geo` (`GeoCoordinates`). Sem coordenadas, o mapa busca o endereço em texto |
| `business_hours` | Texto livre, uma linha por grupo de dias: `Lunes a viernes: 08:00 a 12:00 y 14:00 a 18:00\r\nSábados: 08:00 a 16:00` | `contact.hours` via `parseBusinessHours()` (`lib/hours.ts`). Na página aparece como digitado (rótulo antes do primeiro `:` + texto), em Visítanos e Contacto. Para o JSON-LD `openingHoursSpecification`, lê os dias (`Lunes a viernes`, `Lun - Vie`, `Lunes, miércoles y viernes`, `Sab`…) e as faixas (`08:00 a 12:00`, `8 a 16hs`, `08:00–18:00`); linha ilegível (`Domingos: Cerrado`, `Feriados: consultar`) aparece na página e fica fora do JSON-LD. Vazio = sem horário (não cai para o estático) |

Cada campo vazio ou inválido cai para o valor estático em `contact` (`data/site.ts`), exceto o horário.

### Páginas → `getPage(key)`

Cada node de página (chave = slug: `home`, `servicios`, `productos`, `contacto`) traz `title` e `short_description`. `getPage()` (`lib/cms.ts`) os coloca sobre `data/pages.ts`, campo a campo: `title` → H1 do `PageHeader`, `short_description` → texto abaixo dele. `<title>` e meta description continuam em `data/pages.ts` (`seoTitle`, `seoDescription`) até o node ter campos de SEO. A Home não tem cabeçalho: o `short_description` dela não é usado, e o `seoDescription` dela é fixo para não herdar o texto do node.


Header `X-TuPanel-Key: <API_KEY>`. Uma chamada traz o cliente e **todas as páginas** (geralmente 1–3), indexadas pelo slug:

```json
{
  "client": { "name": "Mundo Car", "phone": "(975) 622211", "facebook": "https://…", "instagram": "https://…", "whatsapp": "595975622211" },
  "pages": {
    "home": {
      "title": "Home",
      "slug": "home",
      "components": [
        {
          "type": "hero",
          "data": {
            "title": "…",
            "subtitle": "…",
            "link": { "url": "/productos", "text": "Ver Productos" },
            "images": [{ "url": "http://<host>/sites/default/files/styles/api_json/public/…/barraled.jpg?itok=…", "alt": "…" }]
          }
        }
      ]
    }
  }
}
```

No site, isso vira `lib/cms.ts`:
- `getCmsSite()`: a chamada cacheada, com tag `site-data`;
- os tipos `CmsSite` / `CmsPage` / `CmsComponent`;
- um getter por seção (`getHomeHero()`, `getHomeFeaturedServices()`, …), que devolve o tipo local, ou `null`/`[]` quando a seção não veio do TuPanel (ver "Fonte da verdade");
- `htmlToText()`: textos de rich text do TuPanel (`"<p>…</p>\n"`) usados como linha curta viram texto puro;
- `findComponent(page, type, variation?)`: uma página pode ter vários paragraphs do mesmo tipo (ex.: vários `cards`), e o `variation` separa um do outro.

| Seção | Paragraph | Campos usados | Continua estático |
|---|---|---|---|
| Hero da Home | `hero` | `title` (obrigatório; se terminar com o nome do site, o nome ganha destaque), `subtitle`, `link` (vazio = só o botão do WhatsApp), `images` (várias imagens se alternam com fade a cada 5,5s). Sem paragraph ou título = sem Hero e `<h1>` oculto | eyebrow, mensagem do WhatsApp, destaques |
| Trabajamos con (Home) | `cards`, `variation: work_with` | `title` (vazio = "Trabajamos con"), `cards[].title` (nome da marca, obrigatório; repetidos são ignorados), `cards[].image {url, alt}` (logo opcional: PNG transparente ou SVG, cinza até o hover; sem logo = nome em texto), `cards[].link` (opcional: site da marca ou `/productos?q=<marca>`). `getHomeBrands()`; nenhum card válido = faixa some | – |
| Servicios más buscados (Home) | `cards`, `variation: featured_services` | `title`, `text` (opcional, abaixo do título), `cards[].title`, `cards[].link.url`, `cards[].image`. Card sem título, link ou imagem é ignorado; nenhum válido = seção some | botão "Más servicios" |
| Trabajos recientes (Home) | `cards`, `variation: bento` | `title`, `text` (HTML vira texto puro), `cards[].title` (nome grande), `cards[].subtitle` (etiqueta verde acima), `cards[].image` (`url` + `alt`). O formato vem da **posição**: 1º alto, 2º largo, 3º alto, 4º e 5º normais (ordem do grid 4×2). Para mudar o formato, reordene no TuPanel. Nenhum card válido = seção some | botão "Ver más trabajos" (Facebook) |
| Productos destacados (Home) | `featured_products` (referências a produtos do TuPanel, escolhidos à mão) | `title` (vazio = "Productos destacados"), `products[]`: `title`, `slug` (→ `/productos/<slug>`), `image {url, alt}`, `brand.name`, `price` (string decimal, `"1750000.00"`), `is_dolar` (preço em US$). Produto sem título, slug ou imagem é ignorado (aviso `[cms]`). Nenhum válido = seção some (sem TuPanel: os mais novos do catálogo simulado). A página de detalhe depende do endpoint de produtos | botões "Ver todos" |
| Visitanos en el taller (Home e Servicios) | `text`, `variation: visit_taller` (um em cada página que mostra a seção) | `title`, `text` (HTML vira texto puro). `getVisitUs(pageKey)`; sem paragraph = seção some; sem `title` = título padrão | endereço/telefone/WhatsApp vêm do `client`; botão "Cómo llegar" abre a rota no Google Maps (`directionsUrl()`: coordenadas ou endereço) |
| Banner de oferta (Home e Servicios) | `product_banner`, `variation: default` (um ou mais por página, em ordem) | `title` (obrigatório), `subtitle` (rótulo pequeno, "Oferta"), `text` (HTML → texto), `price` (normal) + `new_price` (oferta): com os dois, selo `-N%` calculado e preço normal riscado; só um = preço sem desconto; `is_dolar` opcional; `valid_until`, `image {url, alt}` (opcional), `link` (botão secundário opcional). `getProductBanners(pageKey)`; sem paragraph = sem banner | botão "Comprar ahora" (WhatsApp, mensagem gerada com o desconto) |
| Lista de serviços (/servicios) | `services_list` (normalmente um; vários = várias listas, em ordem) | `title` e `text` opcionais (cabeçalho da lista: `<h2>`, e os serviços viram `<h3>`), `services[]`: `title` (obrigatório), `subtitle` (rótulo curto do atalho e âncora `#<slug>`; vazio = título), `text` (HTML → texto), `price` (opcional, "Desde Gs. …"; `is_dolar` opcional), `image {url, alt}` (sem imagem = linha só de texto), `link` opcional (botão extra). `getServiceLists()`; nenhum item válido = sem atalhos e sem linhas. Âncoras repetidas ganham `-2`, únicas entre todas as listas | botão "Consultar" (WhatsApp) |

#### Produtos referenciados em paragraphs (`CmsProductSummary`)

Paragraphs que apontam para produtos (hoje `featured_products`) mandam um resumo de cada um: `id`, `title`, `slug`, `image {url, alt}`, `brand {id, name}`, `price` (string decimal) e `is_dolar`. Em `lib/cms.ts`, `toProductCard()` converte para `ProductCardData` (o mesmo tipo dos cards do catálogo). `is_dolar: true` vira `currency: 'USD'` e o card mostra `US$ 1.750` (`formatPrice`). O carrinho soma em guaraníes, então um item em dólar vai como "consultar precio" na mensagem do WhatsApp.

Os cards mostram a imagem inteira (`object-contain` com margem) sobre o tile claro, porque as fotos do TuPanel podem ter qualquer proporção.

## Endpoints de produtos → `lib/products-api.ts`

Mesma base (`TUPANEL_API_URL`) e mesma `X-TuPanel-Key` do endpoint principal.

| Endpoint | Traz | Notas |
|---|---|---|
| `GET /api/products/list` | `id`, `title`, `slug`, `category {id, name}`, `brand {id, name}`, `price`, `is_dolar`, `out_of_stock`, `short_description`, `changed`, `image {url, alt}` | `meta {page, limit, total}`. Parâmetros abaixo |
| `GET /api/product?slug=<slug>` | o mesmo + `description` (HTML), `key_features[]`, `specifications[] {title, text}`, `images[] {url, alt}`, `sku`, `components[]` | Slug inexistente = 404 |
| `GET /api/product-categories`, `/api/product-brands` | `[{tid, name, slug, count}]` | `count` = produtos publicados do domínio (atualiza ao salvar um produto). Categorias com `count: 0` vêm na lista; o site as esconde |

Parâmetros da lista:

| Parâmetro | Valores | Comportamento |
|---|---|---|
| `page`, `limit` | `page` ≥ 1; `limit` até 100 | Valor inválido em `page` vira 1. **Sem `limit` a API devolve 1 item**: o site sempre manda |
| `q` | texto | Procura em título, SKU, marca, descrição curta e descrição. Sem diferenciar maiúsculas nem acentos. Com várias palavras, o produto precisa ter **todas** ("kojima barra" acha as barras Kojima) |
| `category`, `brand` | slug ou tid | Slug inexistente = lista vazia |
| `sort` | `name` (padrão), `newest`, `price_asc`, `price_desc` | Valor inválido vira `name`. Sem preço vai para o fim nas duas direções de preço. Desempate fixo por título e id: a paginação não repete nem pula itens |

Caches, todos com a tag `products` (`'use cache'` + `cacheLife('hours')`, em `lib/catalog.ts`):
- `getProductsPage({ page, cat, q, sort })`: **uma página** da lista (20 itens, `CATALOG_PAGE_SIZE`), com busca, categoria e ordem resolvidas no TuPanel. Uma entrada de cache por combinação. Usada por `/productos`, relacionados (`category` = slug do produto, `limit` 5) e destaques de reserva.
- `getCategories()`: `/api/product-categories` sem as de `count: 0`, de A a Z. Chips do catálogo, sitemap e link de categoria no breadcrumb do produto (as referências `category {id, name}` não trazem slug; o site cruza pelo id).
- `getProducts()`: **todas** as páginas da lista (100 por vez). Só para o que precisa do conjunto inteiro: sitemap e `generateStaticParams`. Os itens têm `description: []`.
- `getProduct(slug)`: **o detalhe**, na página do produto (descrição, características, especificações, galeria). 404 do TuPanel = página "não encontrada".

Sem `TUPANEL_API_URL`, o catálogo simulado (`data/catalog-mock.ts`) pagina, busca (todas as palavras), filtra e ordena do mesmo jeito, em memória.

Mapeamento para `CatalogProduct`:

| API | `CatalogProduct` |
|---|---|
| `title`, `slug`, `brand.name`, `category.name` | `name`, `slug`, `brand`, `category` (sem categoria = "Otros") |
| `price` (`"1750000.00"`, `null`) | `price` (número; `null`/0 = "Consultar precio" e sem `offers` no JSON-LD) |
| `is_dolar` | `currency: 'USD'` → `US$ 1.750`; no carrinho vai como "consultar precio" |
| `out_of_stock` | `outOfStock`: selo "Sin stock", sem botão de carrinho (só WhatsApp); JSON-LD `availability` |
| `short_description` | `summary`, abaixo do título; sem ela, nada (a descrição longa já aparece embaixo e duplicaria) |
| `changed` | `updatedAt` → `lastModified` no sitemap |
| `image` / `images[]` (`{url, alt}`) | `images`, `imageAlt` (alt da imagem principal; vazio = nome do produto) |
| `description` (HTML), `key_features`, `specifications` | `description[]` (um texto por `<p>`), `features`, `specs {label, value}` |

- Produto sem slug ou título é ignorado (aviso `[products]` no log).
- **Produto sem imagem aparece**, com um placeholder (logo apagada no tile claro, `ProductPlaceholder`). Descartar quebraria a paginação: o `total` da API não bateria com a página. Sem foto, o `og:image` cai na imagem padrão do site e o JSON-LD sai sem `image`.
- Produto sem descrição: `productDescription()` (`lib/seo.ts`) completa a meta description com nome, marca e categoria (110–160 caracteres).
- **Se a lista falhar, `getProducts()` lança erro:** o build falha em vez de publicar um catálogo vazio, e o site no ar continua com a última cópia boa. Sem `TUPANEL_API_URL`, usa o catálogo simulado (`data/catalog-mock.ts`).
- `<title>` do produto: `productTitle()` em `lib/seo.ts` acrescenta marca e cidade quando o nome é curto (30–65 caracteres).
- Webhook: ao salvar um produto, o TuPanel deve mandar `{"tags": ["products"]}` para `/api/invalidate-cache`.

## Imagens do TuPanel

- Vêm do mesmo host da API, em `/sites/default/files/**`, com `?itok=` (token do image style do Drupal).
- O `next.config.ts` libera esse host a partir do `TUPANEL_API_URL`, sem restringir o `search` por causa do `itok`.
- O host local do ddev (`*.ddev.site`) resolve para 127.0.0.1; para ele, o Next exige `images.dangerouslyAllowLocalIP`, que só fica ligado nesse caso.
- Mudou o `next.config.ts` ou o `.env`? **Reinicie o `npm run dev`.**
- Build apontando para o ddev: o `npm run seo:check` acusa "staging/local URLs" por causa das imagens `*.ddev.site`. É esperado; em produção, com o TuPanel publicado, o check passa.

### Problemas encontrados na API (corrigir no TuPanel)

- [x] `/api/products/list` agora traz `price`, `is_dolar`, `out_of_stock`, `short_description`, `changed` e `image {url, alt}`: o catálogo não busca mais o detalhe de cada produto.
- [x] Slug inexistente responde 404. (`?id=` ainda responde 400, mas o site usa só `slug`.)
- [x] `changed` nos produtos → `lastmod` do sitemap.
- [x] Imagens com alt.
- [x] Busca `q` ampliada (SKU, marca, descrição curta; todas as palavras), `slug`/`count` em categorias e marcas, filtro por slug, `sort`.
- [x] `page=0`, `page=-1` e `page=abc` davam 500 com o erro de SQL na resposta: corrigido.
- [ ] Sem `limit` (ou `limit=0`/inválido) a lista devolve 1 item; o padrão deveria ser 20. O site sempre manda `limit`, então não afeta.
- [ ] Sugestão: `slug` nas referências `category`/`brand` dos produtos (hoje o site cruza pelo id).
- [ ] Dados: categoria "Iluminacion" sem acento; alt "R4 Kokima"; alt do Blend diz "500ml" (o produto é 240ml); `subwoofer-kojima-sb3` com marca Sparco; `mtx-tx265s…` (alto-falantes) em Interior; `kit-regimiento-8` sem categoria; `barra-spot-cuadrado` e `sparco-cubre-auto-tri-capa-xl` sem marca; "TECHNOGOLY" no título/slug do foco MH. 29 de 33 produtos sem imagem.

- [x] Páginas `servicios`, `productos` e `contacto` com slug e `short_description`.
- [x] `client.city` ("Encaranción") e `client.email` ("gamil.com") corrigidos.
- [x] `latitude`/`longitude` em `client`.
- [x] `client.business_hours` (horário em texto livre).
- [ ] Falta em `client`: `country` (fallback PY).
- [x] Lista de serviços virou o paragraph próprio `services_list` (antes eram `banner`/service).
- [ ] `services_list`: falta `subtitle` nos itens. Sem ele, as âncoras viram `#instalacion-de-multimedia` e os cards da Home (`/servicios#multimedia`, `#faros-led`, `#barra-led`) não encontram a linha. Preencher "Multimedia", "Faros LED", "Barra LED"… (ou trocar os links dos cards).
- [x] As imagens vêm como `{ "url", "alt" }`. Preencha o alt como uma frase descritiva em espanhol (o que aparece + onde), não só o nome do produto ou do carro.
- [ ] Faltam campos de SEO no node (`seo_title`, `meta_description`); hoje eles ficam em `data/pages.ts`.
- [x] O `facebook` vinha com parâmetros (`&locale=es_LA`, `&local`). O site limpa a URL (`cleanProfileUrl`).

## A confirmar

- [x] Endpoint de produtos: integrado (ver "Endpoints de produtos").
- [ ] Quais tags o TuPanel envia no webhook (hoje o site usa `site-data`).
