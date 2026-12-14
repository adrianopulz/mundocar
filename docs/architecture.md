# Arquitetura e convenções

O Mundo Car é o piloto do padrão de **site PulzLab + TuPanel**. Esta estrutura deve se repetir nos próximos sites.

## Stack

- **Next.js 16** (App Router, Turbopack), **React 19**, **TypeScript**.
  - Leia `node_modules/next/dist/docs/` antes de usar uma API, porque muita coisa mudou.
- **Tailwind v4**, configurado por CSS (`@theme` em `app/globals.css`), sem `tailwind.config` e sem PostCSS.
- **`next/font/google`**: fontes com `display: 'swap'`, expostas como variáveis CSS.
- **`@adrianopulz/next-cms-core`**: conexão com o TuPanel (ver [tupanel.md](tupanel.md)).

## Pastas

```
app/                  rotas. Páginas são Server Components e só montam seções
  layout.tsx          html/body, fontes, metadata padrão, JSON-LD do site, Header/Footer
  robots.ts, sitemap.ts
  icon1.svg, icon2.png, apple-icon.png
components/
  layout/             Header, Footer, NavLinks (menu), TopBar, botões flutuantes
  sections/           uma seção de página = um componente (Hero, ServicesGrid, PageHeader…)
                      → no TuPanel, cada uma corresponde a um tipo de Paragraph
  ui/                 primitivos sem conteúdo: Button, Container, Reveal, Breadcrumbs, icons
  seo/                JsonLd
  <domínio>/          ilhas client de uma funcionalidade (cart/, catalog/)
data/                 conteúdo estático tipado: o "contrato" do que virá do TuPanel
  site.ts             dados globais (nome, menu) + `contact` (fallback de telefone/WhatsApp/redes/e-mail/endereço do TuPanel)
  pages.ts            uma entrada por página: título, descrição, imagem, campos de SEO
  content.ts          conteúdo das seções (hero, serviços, promo, galeria)
  catalog-mock.ts     tipo CatalogProduct + catálogo simulado (só sem TUPANEL_API_URL)
lib/                  acesso a dados e helpers
  tupanel.ts          TUPANEL_API_URL → tupanelApi(path), hasTupanel, tupanelOrigin
  cms.ts              TuPanel: getCmsSite (cacheado) + getters por seção (getHomeHero…)
  catalog.ts          getProducts/getProduct… (cache `products`)
  products-api.ts     endpoints de produtos do TuPanel → CatalogProduct
  seo.ts              buildMetadata, JSON-LD builders
  format.ts           formatGs/formatUsd/formatPrice, normalize, htmlToText
docs/                 esta documentação
scripts/              seo-check.mjs
```

## Regras

1. **Server Components por padrão.** `'use client'` só nas ilhas interativas: menu, carrinho, filtros e galeria de produto. A página e as seções são renderizadas no servidor, então todo o conteúdo já está no HTML inicial (SEO).
2. **Os componentes não buscam dados.** A página busca dados (via `lib/*` ou `data/*`) e passa tudo por props. A seção não sabe se o dado veio do mock ou do TuPanel.
3. **O tipo em `data/` é o contrato.** Ao integrar uma seção, o dado do TuPanel é convertido para esse mesmo tipo, e o componente não muda.
4. **Um único `<h1>` por página.** Fica no `Hero` (home), no `PageHeader` (páginas internas) ou no título do produto. Seções usam `<h2>`; cards usam `<h3>`.
5. **Metadata só via `lib/seo.ts`.** Ver [seo.md](seo.md).
6. **Textos do site em espanhol do Paraguai** (voseo: "escribinos", "visitá"); `lang="es-PY"`, `es_PY` no OG e preços em guaraníes (`formatGs`).
7. **Comentários de código em inglês; documentação em português.**

## Next 16 com `cacheComponents`: o que muda

- **Dados são dinâmicos por padrão.** Para cachear, use uma função `async` com `'use cache'` e `cacheLife(...)`; para invalidar sob demanda, `cacheTag(...)`. Evite também o cache próprio do `fetch` (`next.revalidate`): ele grava em `.next/cache/fetch-cache`, sobrevive entre builds e faz o build sair com dados velhos. Prefira um único cache, o `'use cache'`.
- **`new Date()`, `Math.random()` e `Date.now()`** fora de `'use cache'` tornam a rota dinâmica e geram aviso. Exemplo de como resolver: `components/layout/Footer.tsx` (`CurrentYear`).
- **`useSearchParams`** em client component precisa estar dentro de `<Suspense>`. O fallback deve ser a versão completa e rastreável (ver `app/productos/page.tsx`).
- **`usePathname`/`useParams`/`useSelectedLayoutSegment` também**, quando o componente está no layout de uma rota com parâmetro dinâmico (ex.: menu com link ativo + `/productos/[slug]`). O build e o `next start` local não acusam; no Netlify, um slug que não foi gerado no build é renderizado sob demanda e dá **500** (`CLIENT_HOOK_DYNAMIC` / `NEXT_STATIC_GEN_BAILOUT` no log). Padrão: isolar o hook num componente pequeno dentro de `<Suspense fallback={<versão sem estado ativo>}>` (ver `components/layout/NavLinks.tsx` do Mundo Car).
- **Rota com parâmetro gerada sob demanda: leia `params` dentro de `<Suspense>`.** Um slug que não veio do `generateStaticParams` (produto novo ou inexistente) é renderizado na primeira requisição; no Netlify isso passa pelo caminho de revalidação, que exige um shell estático. `await params` direto na página dá **500** ("uncached or runtime data during prerendering", `NEXT_STATIC_GEN_BAILOUT`) e, para slug inexistente, página em branco. O `next start` local não reproduz (simule com o header `x-prerender-revalidate: <previewModeId de .next/prerender-manifest.json>`). Padrão: a página exporta `<Suspense fallback={<Skeleton/>}>{params.then(({ slug }) => <Detail slug={slug} />)}</Suspense>` e o `Detail` (async) busca os dados e chama `notFound()`. `generateMetadata` pode continuar com `await params`. Exige `app/not-found.tsx` estático (sem dados nem APIs de request). Slug inexistente: 404 no caminho de revalidação; numa requisição em streaming o status fica 200, mas com `noindex` e o conteúdo do 404. Referência: `app/productos/[slug]/page.tsx` do Mundo Car.
- **Sem `filter: blur()` em elemento grande ou animado** (`blur-3xl`, `blur-[80px]`, brilho desfocado que gira). No Mac passa despercebido; no Safari do iOS a página chegou a ficar preta por segundos. Brilho difuso = `radial-gradient(closest-side, cor, transparent)`; brilho de anel = máscara com borda suave; camadas que giram com `will-change-transform`. `backdrop-blur` em barras pequenas é aceitável. Logo e ícones fixos: WebP pré-otimizado em `public/` com `unoptimized` (o otimizador do Next no Netlify revalida a cada acesso).
- **`generateStaticParams` precisa retornar ao menos 1 item**, e `dynamicParams` não existe. Se a lista vier do CMS e puder estar vazia (ex.: TuPanel ainda sem produtos), retorne um placeholder (`[{ slug: '__placeholder__' }]`) e chame `notFound()` para ele na página e em `generateMetadata`. Sem isso o build quebra com `empty-generate-static-params`. Referência: `app/productos/[slug]/page.tsx` do Mundo Car.
  - Um slug fora do build é renderizado na hora. Se não existir, o `notFound()` responde **200 + `noindex`** (o streaming já começou), em vez de 404. O Google respeita o `noindex`; é o comportamento documentado.
- **`next/image`:** `preload` (não mais `priority`) + `fetchPriority="high"` só na imagem LCP do topo. As demais imagens já são lazy por padrão.
- **Ícones do app:** `app/icon1.svg`, `app/icon2.png`, `app/apple-icon.png`. Os arquivos numerados permitem ter vários ícones.

## Design system

- **Tokens em `app/globals.css` (`@theme`):**
  - `brand` (#008ace), `brand-strong` (#0a6fa8, botão com texto branco: contraste AA), `cta` (#57aa1c, **texto preto**);
  - superfícies escuras `ink` / `surface*` / `line` / `muted`;
  - `tile` (#f2f2f2) para fundo de produto.
- **Contraste:** texto branco sobre #57aa1c ou #1289ca reprova no WCAG AA. Use as variações `-strong` ou texto preto.
- **Fotos de produto de fornecedor** (fundo branco) ficam em tile claro com `mix-blend-multiply`. Assim não é preciso PNG transparente no TuPanel.
- **Animações** como tokens (`--animate-*`) e componente `Reveal` (IntersectionObserver). O bloco `prefers-reduced-motion` zera duração **e** `animation-delay`.
- **Botões:** `buttonVariants` (primary / cta / ghost) em `components/ui/Button.tsx`. O `cursor: pointer` global de `button` fica em `globals.css`, porque o Tailwind v4 o removeu.

## Funcionalidades específicas do Mundo Car

- **Carrinho local** (`lib/cart.ts`): `useSyncExternalStore` + `localStorage` (`mundocar:cart:v1`). Não há checkout: o pedido vira uma mensagem de WhatsApp (`cartWhatsappLink`).
- **Catálogo:**
  - `/productos` pagina no servidor: a URL é o estado (`?cat=<slug>&q=&sort=&page=`, `lib/catalog-query.ts`) e cada combinação busca só a página pedida no TuPanel (20 itens). O cabeçalho é estático; a lista fica em `<Suspense>` e é renderizada por requisição, no HTML;
  - `CatalogBrowser` (client): busca em `<form>` GET de verdade (funciona sem JS), disparada 400 ms depois da última tecla ou no Enter, a partir de 2 letras; chips de categoria e páginas são `<a href>` rastreáveis; navegação com `router.push` dentro de `useTransition` (a lista atual fica apagada enquanto a nova carrega; Voltar retorna à busca anterior);
  - `/productos/[slug]` é o detalhe, com galeria, especificações e produtos relacionados.
- **WhatsApp:** `whatsappLink(mensagem)` em `data/site.ts`; botão flutuante em `WhatsappFloat`.
