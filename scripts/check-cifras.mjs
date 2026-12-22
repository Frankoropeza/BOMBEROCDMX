#!/usr/bin/env node
// ============================================================================
// scripts/check-cifras.mjs — Las cifras que el sitio afirma SOBRE SÍ MISMO
// tienen que coincidir con la fuente.
// ----------------------------------------------------------------------------
// POR QUÉ existe: el manual publicaba «0 violaciones en 172 páginas» cuando el
// sitio ya tenía 283, y dos artículos decían «75 reglas» con 81 en el catálogo.
// Nadie mentía: el sistema creció y el texto se quedó. Una referencia que se
// equivoca contando lo suyo no es una referencia, y es exactamente el tipo de
// error que se copia a cada sitio nuevo.
//
// QUÉ mide: cada FUENTE de abajo sabe contar lo suyo (reglas, reglas
// obligatorias, módulos, piezas del canon, artículos publicados). El gate busca
// en el contenido y en el manual las frases «N <cosa>» y falla si N no es el
// número real. Solo se vigilan las cosas que el propio repo puede contar; no se
// inventa un patrón para cada número que aparezca en un texto.
//
// Uso: node scripts/check-cifras.mjs        (corre en el postbuild)
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';

const leer = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');

const reglas = leer('src/guia/manual/reglas.ts');
const site = leer('src/config/site.ts');
const homologar = leer('src/guia/manual/homologar.ts');

const cuenta = (s, re) => (s.match(re) ?? []).length;
const bloque = (s, nombre) => s.match(new RegExp(`export const ${nombre}[\\s\\S]*?\\n\\];`))?.[0] ?? '';

// ── Lo que el repo puede contar ──────────────────────────────────────────────
// [etiqueta en el texto, valor real, cómo se cuenta]  ·  null = la pieza no existe
// en este sitio (un sitio cliente no tiene la capa guía) y no se vigila.
// Los patrones son ESPECÍFICOS a propósito. Un `(\d+) artículos` genérico marcaba
// «hubs con ≥ 3 artículos» (un umbral de la regla, no una cuenta del sitio) y
// «Títulos (3 módulos)» (el nombre de la convención SEO de tres módulos). El gate
// vale si no grita: solo se vigilan frases que solo pueden significar «esto es lo
// que hay hoy en este sitio».
const FUENTES = [
  { cosa: 'reglas', real: reglas ? cuenta(reglas, /id: '[A-Z0-9]+-\d+'/g) : null,
    patrones: [/(\d+)\s+reglas\s+(?:en el manual|publicadas|en (?:diez|once|doce|\d+) [aá]reas|clasificadas)/g,
               /el manual\s+\**(\d+)\s+reglas/g,
               /son\s+\**(\d+)\s+reglas/gi],
    fuente: 'src/guia/manual/reglas.ts' },
  { cosa: 'reglas obligatorias', real: reglas ? cuenta(reglas, /clase: 'obligatoria'/g) : null,
    patrones: [/(\d+)\s+de ellas\s+obligatorias/g, /obligatorias:\s*(\d+)/g],
    fuente: "reglas.ts · clase: 'obligatoria'" },
  { cosa: 'módulos', real: site ? cuenta(bloque(site, 'MODULOS'), /slug:/g) || null : null,
    patrones: [/(?:guía visual tiene|guia visual tiene)\s+\**(\d+)\s+m[oó]dulos/g,
               /(\d+)\s+m[oó]dulos\s+(?:documentados|de la guía|en \/modulos)/g],
    fuente: 'MODULOS en src/config/site.ts' },
  { cosa: 'piezas del canon', real: homologar ? cuenta(bloque(homologar, 'PIEZAS'), /slug: '/g) || null : null,
    patrones: [/canon de homologaci[oó]n\s+\**(\d+)\s+piezas/g, /(\d+)\s+piezas\s+del canon/g],
    fuente: 'PIEZAS en src/guia/manual/homologar.ts' },
  // La portada y el NAV presumen cuántos sitios ha producido el sistema. Es una
  // cifra que crece sola al añadir una ficha a la colección: sin vigilarla, el
  // texto se queda en el número de ayer (es justo lo que este gate existe para
  // evitar). Fuente: las fichas no borrador de src/content/proyectos.
  { cosa: 'dominios en producción', real: fs.existsSync('src/content/proyectos')
      ? fs.readdirSync('src/content/proyectos').filter((f) => /\.mdx?$/.test(f)
          && !/^(?:draft|enRevision):\s*true/m.test(leer(path.join('src/content/proyectos', f)).split('---')[1] ?? '')).length
      : null,
    patrones: [/[Ll]os\s+(\d+)\s+dominios\b/g, /(\d+)\s+dominios\s+en producci[oó]n/g,
               /(\d+)\s+sitios\s+en producci[oó]n/g, /(\d+)\s+sitios\s+que ha producido/g],
    fuente: 'src/content/proyectos' },
  { cosa: 'artículos publicados', real: fs.existsSync('src/content/articulos')
      ? fs.readdirSync('src/content/articulos').filter((f) => /\.mdx?$/.test(f)
          && !/^draft:\s*true/m.test(leer(path.join('src/content/articulos', f)).split('---')[1] ?? '')).length
      : null,
    patrones: [/[Ll]os\s+(\d+)\s+art[ií]culos\b/g, /(\d+)\s+art[ií]culos\s+(?:del blog|publicados|t[eé]cnicos)/g],
    fuente: 'src/content/articulos/*.mdx sin draft' },
];

// ── Dónde se busca: texto que el sitio PUBLICA sobre sí mismo ───────────────
const DIRS = ['src/content/articulos', 'src/guia/manual', 'src/pages/manual', 'src/pages/guia'];
const archivos = [];
for (const d of DIRS) {
  if (!fs.existsSync(d)) continue;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(mdx?|ts|astro)$/.test(e.name)) archivos.push(p);
    }
  })(d);
}

// El TEXTO DE UN ENLACE no es una afirmación del sistema: cita el título de otra
// página. Un artículo se llama «…en 12 módulos» (su slug es su URL y no se cambia
// por una cifra), y las 11 menciones que lo enlazan repiten ese título. Se vigila
// lo que el texto AFIRMA, no lo que nombra. Se sustituyen por espacios para no
// mover las posiciones y poder seguir reportando la línea exacta.
const sinEnlaces = (t) => t
  .replace(/\[([^\]]*)\]\(([^)]*)\)/g, (m) => ' '.repeat(m.length))   // [texto](/ruta)
  .replace(/^(title|seoTitle|slug|label):.*$/gm, (m) => ' '.repeat(m.length)); // títulos propios

const fallos = [];
const vistos = new Set(); // dos patrones pueden marcar la misma frase: se reporta una vez
let afirmaciones = 0;
for (const f of archivos) {
  const texto = sinEnlaces(leer(f));
  const lineas = leer(f).split('\n');
  for (const { real, patrones, fuente } of FUENTES) {
    if (real === null) continue;
    for (const m of patrones.flatMap((re) => [...texto.matchAll(re)])) {
      const n = Number(m[1]);
      afirmaciones++;
      if (n === real) continue;
      const linea = texto.slice(0, m.index).split('\n').length;
      const clave = `${f}:${linea}:${fuente}`;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      fallos.push(`  ${f}:${linea} — dice «${m[0].trim()}» y hay ${real} (${fuente})\n      ${lineas[linea - 1]?.trim().slice(0, 120)}`);
    }
  }
}

if (fallos.length) {
  console.error(`✗ check-cifras — ${fallos.length} cifra(s) que el sitio afirma sobre sí mismo y ya no son ciertas:\n${fallos.join('\n')}`);
  process.exit(1);
}
const medidas = FUENTES.filter((x) => x.real !== null).map((x) => `${x.real} ${x.cosa}`).join(' · ');
console.log(`✓ check-cifras — ${afirmaciones} afirmación(es) numérica(s) coinciden con la fuente: ${medidas}.`);
