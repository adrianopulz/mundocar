# SEO

Este é o padrão consolidado nos sites pulzlab e sifenfacil e aplicado aqui. Todo o código fica em `lib/seo.ts` e `components/seo/JsonLd.tsx`.

## Regras

**Rastreamento**
- `app/robots.ts`: `allow: '/'`, `disallow: ['/api/']` e `Sitemap` com URL absoluta.
- `app/sitemap.ts`: só URLs canônicas finais (https, domínio de produção).
  - Use `lastModified` **fixo** ou a data real de alteração do CMS, nunca `new Date()`; senão o Google ignora o `lastmod`.
  - Com `cacheComponents`, use `'use cache'` + `cacheLife`.
- Conteúdo principal (H1, textos, produtos, FAQ) presente **no HTML inicial**, sem depender de JS.

**Listagens paginadas (catálogo)**
- Páginas e filtros são URLs com links `<a href>` de verdade, renderizados no servidor.
- Indexáveis, com canonical para elas mesmas: a lista (`/productos`), suas páginas (`?page=2`) e as categorias (`?cat=<slug>`, que entram no sitemap, com title e description próprios em `catalogSeo`, `data/pages.ts`).
- `noindex, follow` com canonical na lista sem filtro: busca (`?q=`), ordenação (`?sort=`), categoria inexistente e página além da última. O Google segue os links para os produtos, mas não indexa resultados de busca.
- `buildMetadata({ …, noindex: true })` gera o `robots`.

**Ambientes de teste fora do Google**
- `next.config.ts` manda `X-Robots-Tag: noindex, nofollow` em qualquer host que não seja o domínio de produção (`PRODUCTION_HOST`, com e sem `www`): deploys de branch no netlify.app, previews e localhost. É por host, não por variável, então não tem como esquecer ligado no lançamento.
- Depois de cada deploy, confira: `curl -sI https://<deploy-de-teste>/ | grep -i x-robots` deve mostrar o `noindex`; no domínio de produção, nada.

**Canonical e metadata**
- O layout raiz **não** define `alternates.canonical`, senão todas as páginas herdam `/`.
- Cada página usa `buildMetadata({ path, title, description, image })`. A função devolve canonical, Open Graph completo e Twitter Card.
- O Next mescla metadata de forma rasa: um `openGraph` parcial na página **apaga** `siteName`, `locale` e `type` do layout. Por isso a página nunca monta `openGraph` à mão.
- `<title>` com 50–60 caracteres, marca incluída, único por página (`title.absolute`). Meta description com 140–160 caracteres, única, sem erros de ortografia.
- `lang="es-PY"` e `og:locale = es_PY`.
- `og-image` padrão de 1200×630 em `public/og-image.jpg`. As páginas com foto própria usam essa foto.

**Dados estruturados (JSON-LD)**
- No layout, um `@graph` com:
  - o negócio (subtipo de `LocalBusiness`; aqui `AutoPartsStore`, com `@id` `https://<domínio>/#business`): endereço, telefone, `areaServed`, `sameAs`;
  - o `WebSite` (`publisher` → negócio, `creator` → `https://pulzlab.com.py/#organization`).
- Em toda página com breadcrumb visível, o `BreadcrumbList` sai automaticamente do componente `Breadcrumbs`.
- Em cada produto, um `Product` com `brand`, `image` e `category`. Só inclua `offers` (PYG) se o preço estiver **visível** na página.
- `openingHoursSpecification` sai de `contact.hours` (do `client.business_hours`, `lib/hours.ts`): uma entrada por faixa de horário, com os dias. Linhas sem dias ou faixas legíveis só aparecem na página. Sem horário = nada no site nem no JSON-LD.
- Para FAQ, use `FAQPage`, com as respostas no HTML inicial.
- Sempre renderize com `<JsonLd data={...} />`, que escapa `<`.

**Semântica e imagens**
- Exatamente **1 `<h1>`** por página, depois `h2`/`h3` em ordem, sem pular nível.
- `alt` descritivo em espanhol nas fotos com conteúdo. `alt=""` só em imagens decorativas ou que repetem o texto ao lado.
- `next/image` com `sizes` correto. Só a imagem LCP leva `preload` + `fetchPriority="high"`.
- Links externos: `target="_blank"` + `rel="noopener noreferrer"`. Exceção: nos links do ecossistema PulzLab use só `rel="noopener"`, sem `nofollow` e sem `noreferrer`.

## Definition of Done (toda mudança que toca páginas)

```bash
npm run build
npm run start -- -p 3123 &
npm run seo:check -- http://localhost:3123
```

O `seo:check` percorre o sitemap e valida (contra um domínio real, também confere que não há `X-Robots-Tag: noindex`):
- status 200 e um único `<h1>`;
- tamanho do title e da description;
- canonical igual à própria URL;
- Open Graph completo e `og:url` igual ao canonical;
- JSON-LD válido;
- ausência de `noindex` e de URLs de localhost ou staging.

## Pós-deploy (manual)

- [Rich Results Test](https://search.google.com/test/rich-results) e [Schema Markup Validator](https://validator.schema.org/) na home, em um produto e em uma página interna.
- **Google Search Console**: enviar `https://<domínio>/sitemap.xml` e pedir indexação das páginas principais.
- **PageSpeed Insights** (mobile): LCP e CLS saudáveis.
- Testar o compartilhamento (WhatsApp/Facebook) para ver o OG.

## Pendências do Mundo Car

- [x] Horário de funcionamento → `client.business_hours` → `contact.hours` + `openingHoursSpecification`.
- [ ] URL do Instagram → `site.social.instagram` (entra no `sameAs` automaticamente).
- [ ] Coordenadas (`geo`) do local, se o cliente confirmar o ponto no mapa.
- [ ] Preços reais (hoje simulados).
