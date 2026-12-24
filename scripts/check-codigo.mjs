#!/usr/bin/env node
// ============================================================================
// scripts/check-codigo.mjs — Gate de calidad del CÓDIGO servido (reglas COD-*).
// ----------------------------------------------------------------------------
// Recorre dist/ (después de astro build) y falla si:
//   • COD-01  una página tiene más de una <img loading="eager">, o una eager sin
//             fetchpriority="high" (compiten con el LCP; el resto va lazy).
//   • COD-09  un control con aria-expanded no declara aria-controls o apunta a
//             un id que no existe en la página (disclosure sin vínculo).
//   • COD-04  una URL del sitemap no lleva <lastmod> (solo con historial git
//             completo: sin .git o en un clon superficial se omite este punto).
//   • COD-05  una página trae un <script> ejecutable inline (sin src): la CSP
//             exige script-src 'self' sin 'unsafe-inline'. JSON-LD sí se permite.
//   • COD-12  el CSS publicado trae «transition: all» (enumerar propiedades).
//   • COD-13  falta «touch-action: manipulation» en los controles o
//             «scrollbar-gutter: stable» en html (retardo al toque / salto de ancho).
//   • COD-14  falta «color-scheme» en el CSS o <meta name="theme-color"> en el HTML.
//   • COD-10  una página supera el presupuesto de su perfil (portada, índice,
//             ficha): HTML, CSS y JS que carga, medidos comprimidos con gzip.
//             Presupuestos por defecto abajo; un sitio los ajusta en
//             codigo.json → presupuestos (raíz del repo) con la misma forma;
//             codigo.json → "lastmod": "parcial" desactiva el 100 % de COD-04.
// Corre en postbuild. Solo lee; no modifica nada.
// Uso: node scripts/check-codigo.mjs [--todo]   (--todo lista cada caso y los pesos por página)
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import ts from 'typescript';

const DIST = 'dist';
const TODO = process.argv.includes('--todo');
if (!fs.existsSync(DIST)) { console.error('✗ check-codigo — no existe dist/: corre astro build antes.'); process.exit(1); }

const html = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f);
    else if (e.name.endsWith('.html')) html.push(f);
  }
};
walk(DIST);

const fallos = { 'COD-01': [], 'COD-04': [], 'COD-05': [], 'COD-09': [], 'COD-10': [], 'COD-12': [], 'COD-13': [], 'COD-14': [] };

// Corpus de CSS SERVIDO. Astro reparte los estilos en dos sitios: las hojas de
// /_astro/*.css y los <style> que incrusta en la propia página cuando son
// pequeños. Las reglas de CSS se miden sobre los dos, o un defecto incrustado
// pasaría de largo.
const estilos = [];
let temaColor = false;

// COD-10 — presupuestos en KB gzip, medidos sobre ejemplos.mx (2026-11-30) + ~15 %.
// Perfil por ruta; null = documentación de la plantilla o legal (sin presupuesto).
// Ajustes por sitio en codigo.json (raíz): { "presupuestos": {…}, "lastmod": "parcial" }.
// presupuestos.json (forma antigua) se sigue leyendo.
const AJUSTES = fs.existsSync('codigo.json') ? JSON.parse(fs.readFileSync('codigo.json', 'utf8')) : {};
const PRESUPUESTOS = AJUSTES.presupuestos ?? (fs.existsSync('presupuestos.json')
  ? JSON.parse(fs.readFileSync('presupuestos.json', 'utf8'))
  : { portada: { html: 36, css: 16, js: 8 }, indice: { html: 34, css: 16, js: 8 }, ficha: { html: 42, css: 16, js: 8 } });
const perfil = (rel) => {
  const r = '/' + rel.replace(/\.html$/, '').replace(/(^|\/)index$/, '');
  if (r === '/' || /^\/referencia\/d[123]$/.test(r)) return 'portada';
  if (/^\/(manual|modulos|guia|niveles|starter)(\/|$)|^\/(blog\/anatomia|productos\/guia|servicios\/guia)(\/|$)|^\/(404|gracias|privacidad|terminos|cookies)$/.test(r)) return null;
  if (/^\/(productos|servicios|blog|cobertura)$|^\/blog\/(categoria|tag|pagina)\//.test(r)) return 'indice';
  return 'ficha';
};
const gz = (buf) => zlib.gzipSync(buf, { level: 9 }).length;
// Los módulos generados por Vite se comparten entre entradas. Se analiza cada
// archivo una vez y se recorre su grafo por página, sin seguir import() diferidos.
const origen = 'https://dist.invalid';
const cache = new Map();
function recurso(ruta, js) {
  if (cache.has(ruta)) return cache.get(ruta);
  const archivo = path.join(DIST, ruta);
  if (!fs.existsSync(archivo) || !fs.statSync(archivo).isFile()) return null;
  const buf = fs.readFileSync(archivo);
  const imports = [];
  if (js) {
    const ast = ts.createSourceFile(ruta, buf.toString('utf8'), ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
    for (const nodo of ast.statements) {
      if (!ts.isImportDeclaration(nodo) && !ts.isExportDeclaration(nodo)) continue;
      const spec = nodo.moduleSpecifier;
      if (spec && ts.isStringLiteral(spec) && /^(?:\.{1,2}\/|\/)/.test(spec.text)) {
        const url = new URL(spec.text, origen + ruta);
        if (url.origin === origen) imports.push(url.pathname);
      }
    }
  }
  const datos = { bytes: gz(buf), imports };
  cache.set(ruta, datos);
  return datos;
}

function sumaLocal(rel, entradas, js) {
  const rutas = new Set();
  for (const entrada of entradas) {
    const url = new URL(entrada, origen + '/' + rel);
    if (url.origin === origen) rutas.add(url.pathname);
  }
  let bytes = 0;
  // Set también visita las rutas que se añaden durante la iteración.
  for (const ruta of rutas) {
    const datos = recurso(ruta, js);
    if (!datos) {
      fallos['COD-10'].push(`${rel}: falta el recurso local ${ruta}`);
      continue;
    }
    bytes += datos.bytes;
    for (const hijo of datos.imports) rutas.add(hijo);
  }
  return bytes;
}

const kb = (n) => Math.round(n / 102.4) / 10;
const inlineMax = {};
const maximos = {};
let mayor = { f: '', bytes: 0 };

for (const f of html) {
  const h = fs.readFileSync(f, 'utf8');
  const rel = path.relative(DIST, f);
  const bytes = Buffer.byteLength(h);
  if (bytes > mayor.bytes) mayor = { f: rel, bytes };

  // COD-01 — una sola imagen prioritaria, y con fetchpriority=high.
  const eager = (h.match(/<img\b[^>]*>/g) ?? []).filter((t) => /\bloading="eager"/.test(t));
  if (eager.length > 1) fallos['COD-01'].push(`${rel}: ${eager.length} imágenes eager (máximo 1)`);
  for (const t of eager) {
    if (!/\bfetchpriority="high"/.test(t)) fallos['COD-01'].push(`${rel}: eager sin fetchpriority="high" → ${t.match(/src="([^"]+)"/)?.[1] ?? t.slice(0, 80)}`);
  }

  // COD-10 — presupuesto del perfil.
  const pf = perfil(rel);
  if (pf && PRESUPUESTOS[pf]) {
    const htmlGz = gz(h);
    const css = sumaLocal(rel, [...h.matchAll(/<link\b(?=[^>]*\srel=["']stylesheet["'])[^>]*\shref=["']([^"']+)["']/gi)].map(m => m[1]), false);
    const js = sumaLocal(rel, [...h.matchAll(/<script\b[^>]*\ssrc=["']([^"']+)["']/gi)].map(m => m[1]), true);
    const peso = { html: htmlGz, css, js };
    // El HTML ya paga los <style>. Reportar su contribución marginal sin
    // volver a sumarla al presupuesto de hojas externas.
    const sinEstilos = h.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
    const raw = bytes - Buffer.byteLength(sinEstilos);
    const marginal = raw ? htmlGz - gz(sinEstilos) : 0;
    const detalle = `CSS inline ${raw} B raw / ${marginal} B gzip`;
    if (!inlineMax[pf] || marginal > inlineMax[pf].marginal) inlineMax[pf] = { rel, marginal, detalle };
    if (TODO) console.log(`${rel}: HTML ${bytes} B UTF-8 / ${htmlGz} B gzip · CSS externo ${css} B gzip · ${detalle} · JS ${js} B gzip`);
    for (const k of ['html', 'css', 'js']) {
      if (peso[k] > PRESUPUESTOS[pf][k] * 1024) fallos['COD-10'].push(`${rel} (${pf}): ${k} ${peso[k]} B gzip > ${PRESUPUESTOS[pf][k] * 1024} B`);
      const m = (maximos[`${pf}.${k}`] ??= { kb: 0, rel: '' });
      if (kb(peso[k]) > m.kb) Object.assign(m, { kb: kb(peso[k]), rel });
    }
  }

  // COD-09 — todo aria-expanded con aria-controls hacia un id existente.
  const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const t of h.match(/<[a-z][^>]*\saria-expanded="[^"]*"[^>]*>/g) ?? []) {
    const ctl = t.match(/\saria-controls="([^"]+)"/)?.[1];
    if (!ctl) fallos['COD-09'].push(`${rel}: aria-expanded sin aria-controls → ${t.slice(0, 90)}`);
    else for (const id of ctl.split(/\s+/)) if (!ids.has(id)) fallos['COD-09'].push(`${rel}: aria-controls="${id}" no existe en la página`);
  }

  // COD-05 — ningún <script> ejecutable inline (ni src ni JSON-LD/JSON).
  for (const m of h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    // Excepción declarada: data-cod05="prepintado" (script mínimo que debe correr antes de
    // pintar para evitar CLS; con CSP aplicada necesita su hash). Ver COD-05.
    if (!/\bsrc=/.test(m[1]) && !/type="application\/(ld\+)?json"/.test(m[1]) && !/data-cod05="prepintado"/.test(m[1])) {
      fallos['COD-05'].push(`${rel}: <script> inline → ${m[2].trim().slice(0, 70)}`);
    }
  }
  // <head> válido: un elemento de cuerpo (span, div, p, img…) dentro de <head> lo
  // cierra antes de tiempo y lo que sigue (metas, hojas, scripts) pasa al body.
  const head = h.slice(0, Math.max(0, h.indexOf('</head>')));
  const cuerpo = head.replace(/<script\b[^]*?<\/script>|<style\b[^]*?<\/style>|<template\b[^]*?<\/template>|<noscript\b[^]*?<\/noscript>/g, '')
    .match(/<(span|div|p|img|a|section|button|svg|ul|h[1-6])\b[^>]*>/);
  if (cuerpo) fallos['COD-05'].push(`${rel}: <${cuerpo[1]}> dentro de <head> (cierra el head antes de tiempo) → ${cuerpo[0].slice(0, 60)}`);

  // CSS incrustado en la página y <meta name="theme-color"> (COD-12/13/14).
  for (const m of h.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) estilos.push([rel, m[1]]);
  if (/<meta\b[^>]*name="theme-color"/.test(h)) temaColor = true;

  // Handlers inline (onclick=…) también los bloquea la CSP.
  for (const m of h.matchAll(/<[a-z][^>]*\son(click|load|error|submit|change|input|mouseover)=/gi)) {
    fallos['COD-05'].push(`${rel}: handler inline on${m[1]}=`);
  }
}

// ── Reglas sobre el CSS servido (COD-12/13/14) ──────────────────────────────
const hojas = [];
(function css(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) css(f);
    else if (e.name.endsWith('.css')) hojas.push([path.relative(DIST, f), fs.readFileSync(f, 'utf8')]);
  }
})(DIST);
const corpus = [...hojas, ...estilos];

// COD-12 — «transition: all» (el minificador la deja como «transition:all»).
for (const [donde, c] of corpus) {
  for (const m of c.matchAll(/transition(?:-property)?\s*:\s*all\b/g)) {
    fallos['COD-12'].push(`${donde}: ${c.slice(Math.max(0, m.index - 45), m.index + 25).replace(/\s+/g, ' ').trim()}`);
  }
}
// COD-13 — retardo al toque y salto de ancho: las dos declaraciones globales.
const enAlgunaHoja = (re) => corpus.some(([, c]) => re.test(c));
if (!enAlgunaHoja(/touch-action\s*:\s*manipulation/)) fallos['COD-13'].push('ninguna hoja declara touch-action: manipulation en los controles (tokens.css)');
if (!enAlgunaHoja(/scrollbar-gutter\s*:\s*stable/)) fallos['COD-13'].push('ninguna hoja declara scrollbar-gutter: stable en html (tokens.css)');
// COD-14 — esquema de color del documento.
if (!enAlgunaHoja(/color-scheme\s*:\s*(light|dark|light dark|normal)/)) fallos['COD-14'].push('ninguna hoja declara color-scheme en :root (tokens.css)');
if (html.length && !temaColor) fallos['COD-14'].push('ninguna página emite <meta name="theme-color"> (BaseLayout, desde SITE.themeColor)');

// COD-04 — lastmod en cada URL del sitemap, si el repo tiene historial.
// Historial completo: en un clon superficial (CI con depth=1, p. ej. builds de
// Cloudflare Pages por Git) faltan fechas y COD-04 daría falsos fallos.
// "lastmod": "parcial" en codigo.json: el sitio omite a propósito la fecha de las
// URLs sin archivo fuente confiable (mejor omitir que mentir); no se exige el 100 %.
const tieneGit = fs.existsSync('.git') && !fs.existsSync('.git/shallow') && AJUSTES.lastmod !== 'parcial';
if (tieneGit) {
  for (const sm of fs.readdirSync(DIST).filter((n) => /^sitemap(?:-\d+)?\.xml$/.test(n))) {
    const xml = fs.readFileSync(path.join(DIST, sm), 'utf8');
    // Un sitio que decidió no emitir lastmod (ninguna <url> lo trae) no falla:
    // la regla exige que, si hay fechas, estén en todas las URLs.
    if (!/<lastmod>/.test(xml)) continue;
    for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      if (!/<lastmod>/.test(m[1])) fallos['COD-04'].push(`${sm}: sin lastmod → ${m[1].match(/<loc>([^<]+)/)?.[1]}`);
    }
  }
}

const total = Object.values(fallos).reduce((n, l) => n + l.length, 0);
const info = `mayor HTML ${mayor.f} (${mayor.bytes} B UTF-8, ${kb(mayor.bytes)} KiB) · máximos gzip ` +
  ['portada', 'indice', 'ficha'].map((p) => `${p} ${['html', 'css', 'js'].map((k) => `${k} ${maximos[`${p}.${k}`]?.kb ?? 0}/${PRESUPUESTOS[p]?.[k] ?? '–'}`).join(' ')}`).join(' · ');
for (const [pf, m] of Object.entries(inlineMax)) {
  console.log(`  ${pf} · máximo marginal de ${m.detalle} (incluido en HTML) · ${m.rel}`);
}
if (total) {
  console.error(`✗ check-codigo — ${total} fallo(s):`);
  for (const [regla, lista] of Object.entries(fallos)) {
    if (!lista.length) continue;
    console.error(`  ${regla} (${lista.length}) — ver /manual/reglas/codigo#${regla}`);
    for (const l of (TODO ? lista : lista.slice(0, 8))) console.error(`    ${l}`);
    if (!TODO && lista.length > 8) console.error(`    … y ${lista.length - 8} más (--todo)`);
  }
  console.error(`  info: ${info}`);
  // `process.exit` corta la escritura pendiente cuando la salida va a una
  // tubería: el informe sale recortado y el sitio parece tener menos defectos.
  process.exitCode = 1;
} else {
  console.log(`✓ check-codigo — ${html.length} páginas y ${hojas.length} hoja(s) de estilo: una imagen prioritaria como máximo, sin JS inline, disclosures enlazados, dentro de presupuesto, transiciones enumeradas, toque sin retardo y esquema de color declarado${tieneGit ? ', lastmod en todo el sitemap' : ''}. ${info}.`);
}
