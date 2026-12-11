# Site novo PulzLab + TuPanel

O checklist virou o skill **`pulzlab-new-site`**, em `~/.claude/skills/pulzlab-new-site/` (pasta versionada com git, local).

## Como usar

```bash
npx create-next-app@latest <nome>   # TypeScript, ESLint, Tailwind, App Router, sem src/, alias @/*
cd <nome>
claude                              # e peça: "monta o site PulzLab" (ou /pulzlab-new-site)
```

O skill confere o token do GitHub Packages, pergunta os dados do cliente, copia os templates (SEO, `lib/cms.ts`, webhook, docs, `seo:check`), preenche `data/site.ts` e roda `build` + `seo:check`.

## Como manter atualizado

Quando o Mundo Car (ou outro site) ganhar uma melhoria genérica, peça: **"atualiza o skill pulzlab-new-site com o que fizemos aqui"**. O modo "atualizar" compara os templates com o projeto, traz só o que é genérico e registra no `CHANGELOG.md` do skill.

Os templates diferem do Mundo Car de propósito em um ponto: lá os fatos do negócio e o SEO padrão ficam todos em `data/site.ts` (aqui, parte fica em `lib/seo.ts`).
