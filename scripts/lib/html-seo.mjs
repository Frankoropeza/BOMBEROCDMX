import fs from 'node:fs';
import path from 'node:path';

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const f = path.join(dir, e.name);
  return e.isDirectory() ? walk(f) : e.isFile() && e.name.endsWith('.html') ? [f] : [];
});
export const decode = (s) => s
  .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/\b([\w:-]+)(?:\s*=\s*(["'])(.*?)\2)?/gs)]
  .slice(1).map(([, k, , v]) => [k.toLowerCase(), v === undefined ? '' : decode(v)]));
// Etiqueta con atributos entre comillas: un `>` dentro de content="…" no la cierra.
const TAG = (name) => new RegExp(`<${name}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi');
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const headingText = (html, open) => text(html) || attrs(open)['aria-label']?.trim()
  || [...html.matchAll(TAG('img'))].map((m) => attrs(m[0]).alt ?? '').join(' ').trim();
/** dist/a/b.html → /a/b ; dist/index.html → / */
const fileToPath = (file, dist) => {
  let rel = '/' + path.relative(dist, file).split(path.sep).join('/');
  rel = rel.replace(/\.html$/, '');
  if (rel.endsWith('/index')) rel = rel.slice(0, -'/index'.length) || '/';
  return rel || '/';
};
export function leerPaginas(root, dist) {
  const pages = [];
  for (const file of walk(dist)) {
    const name = path.basename(file);
    if (/^(google.*|yandex_.*|BingSiteAuth.*)\.html$/i.test(name)) continue;
    const html = fs.readFileSync(file, 'utf8');
    if (/<meta\b[^>]*http-equiv\s*=\s*(["'])refresh\1/i.test(html)) continue; // redirección
    const p = fileToPath(file, dist);
    const head = html.split(/<\/head>/i)[0] ?? '';
    const metaTags = [...head.matchAll(TAG('meta'))].map((m) => attrs(m[0]));
    const linkTags = [...head.matchAll(TAG('link'))].map((m) => attrs(m[0]));
    const robots = metaTags.find((a) => a.name?.toLowerCase() === 'robots')?.content ?? '';
    const body = html.slice(head.length);
    const main = (body.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '')
      .replace(/<(nav|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
    pages.push({
      file: path.relative(root, file),
      path: p,
      is404: p === '/404',
      title: text(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
      brand: metaTags.find((a) => a.property?.toLowerCase() === 'og:site_name')?.content ?? '',
      description: (metaTags.find((a) => a.name?.toLowerCase() === 'description')?.content ?? '').trim(),
      robots,
      noindex: /noindex/i.test(robots),
      canonical: linkTags.find((a) => a.rel?.toLowerCase() === 'canonical')?.href ?? '',
      h1: [...body.matchAll(/(<h1\b[^>]*>)([\s\S]*?)<\/h1>/gi)].map((m) => headingText(m[2], m[1])),
      headings: [...main.matchAll(/(<(h[2-6])\b[^>]*>)([\s\S]*?)<\/\2>/gi)]
        .map((m) => ({ tag: m[2], value: headingText(m[3], m[1]) })),
      imgs: [...body.matchAll(TAG('img'))].map((m) => attrs(m[0])),
      links: [...body.matchAll(TAG('a'))].map((m) => attrs(m[0]).href).filter(Boolean),
      jsonld: [...html.matchAll(/<script\b[^>]*type\s*=\s*(["'])application\/ld\+json\1[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[2]),
    });
  }
  return pages;
}
