# Setup do ambiente

Vale para o Mundo Car e para qualquer site PulzLab + TuPanel.

## 1. Node

- A versão fica fixada no `.nvmrc` (hoje `24.19.0`). Rode `nvm use` ao entrar no projeto.
- Projeto novo: crie o `.nvmrc` com a versão LTS em uso e commite.
- O pulzlab ainda está em `v22.22.1`, então cada projeto usa o seu.

## 2. Pacote privado `@adrianopulz/next-cms-core` (GitHub Packages)

O pacote está no GitHub Packages e precisa de token com o escopo `read:packages`.

**No projeto** fica um `.npmrc` commitado, sem segredo:

```ini
# GitHub Packages - autenticação para pacotes @adrianopulz
@adrianopulz:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

**Na máquina** a configuração é global, uma vez só:
- `~/.npmrc` com o registry `@adrianopulz` e o `_authToken`;
- a variável `GITHUB_TOKEN` exportada no shell (`~/.zshrc`).

> ⚠️ **As duas coisas são necessárias.** O `.npmrc` do projeto tem prioridade sobre o `~/.npmrc` para a mesma chave. Sem a variável `GITHUB_TOKEN`, o `${GITHUB_TOKEN}` fica vazio e o npm responde **401 Unauthorized**, mesmo com o token certo no `~/.npmrc`. Na Vercel e no CI, cadastre `GITHUB_TOKEN` nas variáveis de ambiente do build.

Verificação, sem imprimir o token:

```bash
grep -q "npm.pkg.github.com/:_authToken" ~/.npmrc && echo "~/.npmrc ok" || echo "FALTA token no ~/.npmrc"
[ -n "$GITHUB_TOKEN" ] && echo "GITHUB_TOKEN ok" || echo "FALTA export GITHUB_TOKEN"
npm view @adrianopulz/next-cms-core version   # deve imprimir a versão (ex.: 1.0.2)
```

Instalação:

```bash
npm install @adrianopulz/next-cms-core@latest
```

## 3. Variáveis de ambiente (`.env.local`, nunca commitado)

| Variável | Uso |
|---|---|
| `TUPANEL_API_URL` | Base da API do TuPanel, **com** `/api`: `https://<site>.tupanel.com.py/api` (local: `http://<site>.tupanel.ddev.site/api`). O código monta `/site`, `/products/list`, etc. a partir dela (`lib/tupanel.ts`) e libera o host das imagens. Vazia = conteúdo estático e catálogo simulado |
| `API_KEY` | Chave enviada no header `X-TuPanel-Key`. Também valida o webhook `/api/invalidate-cache` |
| `GITHUB_TOKEN` | Só no build (Vercel/CI), para instalar o pacote privado |

O `.gitignore` já ignora `.env*`.

> Legado: sites configurados antes usam `API_SITE_ENDPOINT=<base>/site`. Ainda funciona (o `/site` final é removido), mas `TUPANEL_API_URL` tem prioridade e é a variável a cadastrar em ambientes novos.

## 4. Comandos

```bash
npm run dev          # desenvolvimento (Turbopack)
npm run build        # build de produção; também valida tipos
npm run start        # serve o build
npm run lint
npm run seo:check -- http://localhost:3123   # validação de SEO contra um build rodando (docs/seo.md)
```

## 5. `next.config.ts` base

```ts
const nextConfig: NextConfig = {
  experimental: { agentFeedback: true },
  cacheComponents: true,     // cache explícito com 'use cache' (ver architecture.md)
  partialPrefetching: true,  // obrigatório junto com cacheComponents
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } }, // Tailwind v4 sem PostCSS
  },
};
```

Imagens remotas (do TuPanel) entram em `images.remotePatterns` no formato **objeto** (`{ protocol, hostname, pathname }`). Com `new URL('...')`, a busca vira vazia e o Next rejeita URLs com query string (erro 400 "url parameter is not allowed").

## 6. Deploy (Netlify) e página de espera

| Branch | Onde roda | Para quê |
|---|---|---|
| `coming-soon` | domínio de produção (mundocar.com.py), como *production branch* do Netlify | Página de espera com SEO, até o lançamento. **Descartável: nunca é mesclada.** |
| `dev` | *branch deploy* no netlify.app | Site completo para validar com o cliente (`noindex` automático fora do domínio de produção) |
| `main` | (vazia de uso até o lançamento) | Recebe a `dev` no lançamento |

- A `coming-soon` não usa TuPanel nem o pacote privado: o deploy dela não precisa de variáveis. A `dev` precisa de `TUPANEL_API_URL`, `API_KEY` (TuPanel **online**, não o ddev) e `GITHUB_TOKEN`.
- Search Console: verificar o domínio por **DNS (TXT)**, para a verificação sobreviver à troca de branch.
- **Lançamento:** merge `dev` → `main`; no Netlify, *production branch* `coming-soon` → `main`; cadastrar as variáveis de produção; `npm run seo:check -- https://mundocar.com.py`; reenviar o sitemap no Search Console. As URLs continuam as mesmas (`/` não muda, o sitemap só cresce).
- O Netlify não é adaptador verificado do Next 16 (ver `node_modules/next/dist/docs/app/getting-started/deploying.md`). Teste no deploy da `dev`: `cacheComponents`, imagens do TuPanel, webhook de invalidação e o cabeçalho `X-Robots-Tag`. Se algo falhar, a Vercel é a alternativa sem surpresas.

