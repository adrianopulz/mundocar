#!/usr/bin/env node
// SEO smoke test against a running build (see docs/seo.md).
//
//   npm run build && npm run start -- -p 3123
//   npm run seo:check -- http://localhost:3123
//
// For every URL in /sitemap.xml it checks: status 200, one <h1>, <title> and
// meta description length, canonical = the page's own URL, full Open Graph,
// valid JSON-LD, and no noindex / localhost / staging leftovers in the HTML.
// Against a real domain it also checks the X-Robots-Tag header.
// Exits with code 1 when any check fails.

const base = (process.argv[2] ?? 'http://localhost:3123').replace(/\/$/, '');
const STAGING = /localhost|127\.0\.0\.1|tusitio|vercel\.app|netlify\.app|\.ddev\.site|uat\./i;

const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (html, attr, name) =>
  html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1];

async function get(url) {
  const res = await fetch(url, { redirect: 'manual' });
  return { status: res.status, text: await res.text(), robotsHeader: res.headers.get('x-robots-tag') ?? '' };
}

// Non-production hosts get `X-Robots-Tag: noindex` on purpose (next.config.ts),
// so the header is only checked when testing a real domain.
const isLocal = /localhost|127\.0\.0\.1/.test(base);

const robots = await get(`${base}/robots.txt`);
const sitemap = await get(`${base}/sitemap.xml`);
const siteUrls = [...sitemap.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (!siteUrls.length) {
  console.error(`✗ No URLs in ${base}/sitemap.xml (status ${sitemap.status})`);
  process.exit(1);
}
const origin = new URL(siteUrls[0]).origin;

let failed = 0;
const report = (ok, msg) => {
  if (!ok) failed++;
  console.log(`  ${ok ? '✓' : '✗'} ${msg}`);
};

console.log(`robots.txt (${robots.status})`);
report(robots.status === 200 && /Sitemap: https:\/\//.test(robots.text), 'status 200 with absolute Sitemap line');
report(!/Disallow: \/\s*$/m.test(robots.text), 'does not block the whole site');

for (const url of siteUrls) {
  const path = url.slice(origin.length) || '/';
  const { status, text: html, robotsHeader } = await get(base + path);
  console.log(`\n${path} (${status})`);
  report(status === 200, 'status 200');
  if (status !== 200) continue;

  const title = decode(html.match(/<title>(.*?)<\/title>/)?.[1] ?? '');
  const desc = decode(meta(html, 'name', 'description') ?? '');
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => m[1]);

  report(h1 === 1, `exactly one <h1> (found ${h1})`);
  report(title.length >= 30 && title.length <= 65, `title ${title.length} chars: "${title}"`);
  report(desc.length >= 110 && desc.length <= 165, `description ${desc.length} chars`);
  report(canonical === url, `canonical ${canonical ?? '(missing)'}`);
  for (const p of ['og:title', 'og:description', 'og:url', 'og:image', 'og:site_name', 'og:locale', 'og:type']) {
    if (!meta(html, 'property', p)) report(false, `missing ${p}`);
  }
  report(meta(html, 'property', 'og:url') === url, 'og:url matches canonical');
  report(jsonLd.length > 0, `JSON-LD blocks: ${jsonLd.length}`);
  for (const block of jsonLd) {
    try {
      JSON.parse(block);
    } catch {
      report(false, 'invalid JSON-LD');
    }
  }
  report(!/<meta name="robots" content="[^"]*noindex/.test(html), 'no noindex');
  if (!isLocal) report(!/noindex/i.test(robotsHeader), `no X-Robots-Tag noindex${robotsHeader ? ` (got "${robotsHeader}")` : ''}`);
  const leaks = [...new Set([...html.matchAll(/https?:\/\/[^"'\s<>)]+/g)].map((m) => m[0]).filter((u) => STAGING.test(u)))];
  report(leaks.length === 0, leaks.length ? `staging/local URLs: ${leaks.slice(0, 3).join(', ')}` : 'no staging/local URLs');
}

console.log(failed ? `\n✗ ${failed} check(s) failed` : '\n✓ All SEO checks passed');
process.exit(failed ? 1 : 0);
