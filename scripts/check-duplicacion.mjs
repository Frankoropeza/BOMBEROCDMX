#!/usr/bin/env node
/**
 * check-duplicacion.mjs — Detector de duplicación editorial y canibalización.
 *
 * Modos de uso:
 *   node scripts/check-duplicacion.mjs                       → revisa el repo actual
 *   node scripts/check-duplicacion.mjs --vertical ../A ../B  → cruza títulos entre sitios hermanos
 *
 * Detecta:
 *  1. Preguntas FAQ repetidas de forma idéntica en 3+ documentos del mismo sitio.
 *  2. Pares de artículos gemelos (-tecnica vs -confianza/-marketing) en el mismo blog.
 *  3. (Con --vertical) Títulos idénticos o casi idénticos entre dominios hermanos.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { cargarPaginas } from './gates/lib.mjs';

function walkMarkdown(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (/\.(md|mdx)$/i.test(entry.name) && !entry.name.startsWith('_')) out.push(full);
  }
  return out.sort();
}

function normalize(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(raw) {
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const m = fm.match(/^title:\s*["']?([^"'\n]+)["']?/m);
  return m ? m[1].trim() : '';
}

function extractFaqQuestions(raw) {
  const qs = [];
  for (const m of raw.matchAll(/^\s*-?\s*question:\s*["']?([^"'\n]+)["']?/gm)) qs.push(m[1].trim());
  for (const m of raw.matchAll(/^(?:###\s+|\*\*)(¿[^?\n*]+\?)/gm)) qs.push(m[1].trim());
  for (const m of raw.matchAll(/<h3[^>]*>(¿[^?<]+\?)<\/h3>/gi)) qs.push(m[1].trim());
  return qs;
}

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const repoIdx = args.indexOf('--repo');
const targetRepo = repoIdx !== -1 && args[repoIdx + 1] ? path.resolve(args[repoIdx + 1]) : process.cwd();
const cleanArgs = args.filter((a, i) => a !== '--strict' && i !== repoIdx && (repoIdx === -1 || i !== repoIdx + 1));
const verticalIdx = cleanArgs.indexOf('--vertical');

if (verticalIdx !== -1) {
  const repos = cleanArgs.slice(verticalIdx + 1).filter(Boolean);
  if (repos.length < 2) {
    console.error('check-duplicacion: pasa al menos dos rutas después de --vertical');
    process.exit(1);
  }
  const byTitle = new Map();
  let totalDocs = 0;
  for (const repo of repos) {
    const repoName = path.basename(path.resolve(repo));
    const files = walkMarkdown(path.join(repo, 'src/content'));
    totalDocs += files.length;
    for (const file of files) {
      const title = extractTitle(readFileSync(file, 'utf8'));
      const norm = normalize(title);
      if (norm.length < 18) continue;
      const list = byTitle.get(norm) ?? [];
      list.push({ repo: repoName, rel: path.relative(repo, file), title });
      byTitle.set(norm, list);
    }
  }
  const clashes = [];
  for (const [, list] of byTitle) {
    const distinctRepos = new Set(list.map((x) => x.repo));
    if (distinctRepos.size >= 2) clashes.push(list);
  }
  console.log(`check-duplicacion (--vertical): ${repos.length} sitios, ${totalDocs} documentos, ${clashes.length} choque(s) exacto(s) de título entre dominios.`);
  for (const group of clashes.slice(0, 20)) {
    console.log(`  aviso  «${group[0].title}» → ${group.map((g) => `${g.repo}:${g.rel}`).join(' | ')}`);
  }
  process.exit(0);
}

// Modo local: revisa el repo objetivo
const contentDir = path.join(targetRepo, 'src/content');
const files = walkMarkdown(contentDir);
const faqMap = new Map();
const twinMap = new Map();

for (const file of files) {
  const rel = path.relative(contentDir, file).replaceAll(path.sep, '/');
  const raw = readFileSync(file, 'utf8');

  for (const q of extractFaqQuestions(raw)) {
    const norm = normalize(q);
    if (norm.length < 16) continue;
    const arr = faqMap.get(norm) ?? [];
    arr.push({ rel, q });
    faqMap.set(norm, arr);
  }

  const base = path.basename(file).replace(/\.(md|mdx)$/i, '');
  const twinMatch = base.match(/^(.+)-(tecnica|confianza|marketing|comercial)$/);
  if (twinMatch) {
    const stem = twinMatch[1];
    const arr = twinMap.get(stem) ?? [];
    arr.push(rel);
    twinMap.set(stem, arr);
  }
}

const repeatedFaqs = [...faqMap.values()].filter((arr) => new Set(arr.map((x) => x.rel)).size >= 3);
const twinPairs = [...twinMap.entries()].filter(([, arr]) => arr.length >= 2);

for (const arr of repeatedFaqs.slice(0, 15)) {
  const uniqueFiles = new Set(arr.map((x) => x.rel)).size;
  console.log(`  aviso  FAQ repetida (${uniqueFiles} archivos): «${arr[0].q}»`);
}
for (const [stem, arr] of twinPairs.slice(0, 15)) {
  console.log(`  aviso  posibles artículos gemelos («${stem}»): ${arr.join(' · ')}`);
}

console.log(`check-duplicacion: ${files.length} documentos revisados · ${repeatedFaqs.length} FAQ(s) repetidas (3+) · ${twinPairs.length} par(es) gemelo(s).`);
const archivoFichas = path.join(targetRepo, 'src/config/fichas.json');
const carpetaFichas = path.join(targetRepo, 'src/config/fichas');
let duplicadosFicha = 0;
if (existsSync(archivoFichas) || existsSync(carpetaFichas)) {
  const fichas = existsSync(carpetaFichas)
    ? readdirSync(carpetaFichas, { recursive: true }).filter(f => f.endsWith('.json'))
      .map(f => JSON.parse(readFileSync(path.join(carpetaFichas, f), 'utf8')))
    : Object.values(JSON.parse(readFileSync(archivoFichas, 'utf8')));
  const vistos = new Map();
  for (const f of fichas) {
    const textos = [f.usoPrevisto, ...f.aplicaciones, ...f.cotizacion, f.mantenimiento, ...f.faq.flat()];
    for (const texto of textos) {
      const clave = normalize(texto);
      const anterior = vistos.get(clave);
      if (anterior && anterior !== f.ruta) {
        console.error('Texto repetido en fichas:', anterior, f.ruta, texto);
        duplicadosFicha++;
      }
      vistos.set(clave, f.ruta);
    }
  }
  console.log('check-duplicacion: %d fichas · %d textos repetidos.', fichas.length, duplicadosFicha);
}
// Compara la prosa renderizada: incluye ampliaciones Markdown y texto generado desde JSON.
const paginas = cargarPaginas(path.join(targetRepo, 'dist'));
const catalogo = new Map();
for (const p of paginas.filter(p => !p.ruta.startsWith('/guias'))) {
  for (const el of p.raiz.querySelectorAll('main article p, main .intro, main .faq__a')) {
    catalogo.set(normalize(el.text), p.ruta);
  }
}
let parrafosRepetidos = 0;
for (const p of paginas.filter(p => p.ruta.startsWith('/guias/'))) {
  for (const el of p.raiz.querySelectorAll('main article p, main .intro, main .faq__a')) {
    if (el.querySelector('time')) continue;
    const clave = normalize(el.text);
    if (!clave) continue;
    const anterior = catalogo.get(clave);
    if (anterior && anterior !== p.ruta) {
      console.error('Párrafo repetido:', anterior, p.ruta, el.text);
      parrafosRepetidos++;
    }
    catalogo.set(clave, p.ruta);
  }
}
console.log('check-duplicacion: %d párrafos repetidos en guías.', parrafosRepetidos);
if (strict && (parrafosRepetidos || repeatedFaqs.length > 0 || twinPairs.length > 0 || duplicadosFicha > 0)) {
  process.exit(1);
}
