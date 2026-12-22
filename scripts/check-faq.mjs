// ============================================================================
// check-faq.mjs — Gate de la regla CNV-07 (preguntas frecuentes en TODAS las páginas).
// ----------------------------------------------------------------------------
// Recorre dist/**/*.html y exige en cada página pública:
//   1. exactamente UN módulo de preguntas (section[data-fwc-modulo], FAQWithContact:
//      preguntas | formulario a WhatsApp);
//   2. 8 o más preguntas visibles (FAQ_MIN, src/lib/faq.ts);
//   3. un FAQPage en el JSON-LD cuyas preguntas están TODAS a la vista Y cuya
//      respuesta está contenida en la respuesta visible de esa misma pregunta
//      (comparar solo los nombres dejaba pasar un acceptedAnswer distinto del
//      texto en pantalla: contenido oculto para Google y para el visitante).
// Fuera: redirecciones (meta refresh) y los escenarios de captura /guia/capturas/*
// (noindex, sin chrome). /modulos/faq-with-contact muestra el módulo dos veces a
// propósito (demo de su anatomía).
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const MIN = 8;
const DOBLE_PERMITIDO = new Set(['modulos/faq-with-contact.html', 'modulos/faq-with-contact/index.html']);
const paginas = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (!['starter', '_astro', 'images', 'og'].includes(f)) walk(p); }
    else if (p.endsWith('.html')) paginas.push(p);
  }
})(DIST);

// `&lt;` y `&gt;` se decodifican también: el HTML visible escapa los marcadores de
// plantilla del copy («/servicios/&lt;id&gt;») y el JSON-LD los lleva en texto plano.
// Sin decodificarlos, dos textos idénticos parecerían distintos.
const entidades = (t) => t.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
// texto() limpia HTML: quita etiquetas y DESPUÉS decodifica entidades.
const texto = (t) => entidades(t.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
// plano() normaliza un string que YA es texto plano (el del JSON-LD). Quita solo
// las etiquetas HTML que el copy puede traer (la lista de sanitizeInlineHtml en
// src/lib/html.ts) y NO toca lo que solo parece etiqueta: los marcadores del copy
// («/servicios/<id>») son contenido, y borrarlos inventaba una diferencia con el
// HTML visible, que los trae escapados como «&lt;id&gt;».
const ETIQUETAS_COPY = new Set(['strong', 'b', 'em', 'i', 'code', 'br', 'a', 'ul', 'ol', 'li', 'p']);
const plano = (t) => entidades(
  t.replace(/<(\/?)([a-z][a-z0-9]*)\b([^<>]*)>/gi, (raw, _c, tag) => (ETIQUETAS_COPY.has(tag.toLowerCase()) ? '' : raw)),
).replace(/\s+/g, ' ').trim();
const fallos = [];
let revisadas = 0;
for (const p of paginas) {
  const rel = path.relative(DIST, p);
  if (rel === '404.html' || rel.startsWith('guia/capturas/')) continue;
  const html = fs.readFileSync(p, 'utf8');
  if (/http-equiv="refresh"/i.test(html)) continue;
  revisadas++;
  const modulos = (html.match(/<section[^>]*\sdata-fwc-modulo[\s>]/g) || []).length;
  const bloque = (html.split(/<section[^>]*\sdata-fwc-modulo[\s>]/)[1] || '').split('fwc__col-form')[0];
  const visibles = [...bloque.matchAll(/class="faq__q[^"]*"[^>]*>([\s\S]*?)<\/(summary|button|span)>/g)].map((m) => texto(m[1]));
  // Pregunta → respuesta VISIBLE, para poder cotejar el par completo contra el
  // schema: comparar solo los nombres dejaba pasar un acceptedAnswer distinto del
  // texto en pantalla, que es exactamente lo que Google llama contenido oculto.
  const respuestaVisible = new Map();
  for (const it of bloque.matchAll(/<details[^>]*class="faq__item[^"]*"[\s\S]*?<\/details>/g)) {
    const q = it[0].match(/class="faq__q[^"]*"[^>]*>([\s\S]*?)<\/(summary|button|span)>/);
    const a = it[0].match(/class="faq__a[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    if (q && a) respuestaVisible.set(texto(q[1]), texto(a[1]));
  }
  const enSchema = [];
  const paresSchema = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      for (const n of j['@graph'] || [j]) {
        if (n['@type'] !== 'FAQPage') continue;
        enSchema.push(...n.mainEntity.map((q) => q.name.trim()));
        paresSchema.push(...n.mainEntity.map((q) => ({ q: q.name.trim(), a: plano(String(q.acceptedAnswer?.text ?? '')) })));
      }
    } catch { /* JSON-LD inválido: lo vigila check-seo */ }
  }
  const prob = [];
  if (modulos === 0) prob.push('sin módulo de preguntas');
  else if (modulos > 1 && !DOBLE_PERMITIDO.has(rel)) prob.push(`${modulos} módulos de preguntas`);
  if (modulos && visibles.length < MIN) prob.push(`${visibles.length} preguntas (mínimo ${MIN})`);
  if (!enSchema.length) prob.push('sin FAQPage en el JSON-LD');
  const ocultas = enSchema.filter((q) => !visibles.includes(q));
  if (ocultas.length) prob.push(`FAQPage con preguntas no visibles: «${ocultas[0]}»`);
  // La RESPUESTA del schema tiene que estar en la respuesta visible de esa misma
  // pregunta. Se exige inclusión, no igualdad: la respuesta en pantalla puede
  // traer un enlace o una frase más, pero no puede faltarle lo que el schema dice.
  for (const par of paresSchema) {
    const vista = respuestaVisible.get(par.q);
    if (vista === undefined) continue; // la pregunta ya se reportó como no visible
    if (!par.a) { prob.push(`FAQPage sin respuesta en «${par.q.slice(0, 50)}»`); continue; }
    if (!vista.includes(par.a)) {
      prob.push(`respuesta del FAQPage distinta de la visible en «${par.q.slice(0, 50)}»`);
    }
  }
  if (prob.length) fallos.push(`  /${rel} — ${prob.join('; ')}`);
}

if (fallos.length) {
  console.error(`✗ check-faq — ${fallos.length} página(s) incumplen CNV-07 (módulo de preguntas de dos columnas, ${MIN}+ preguntas, FAQPage visible):\n${fallos.join('\n')}`);
  process.exit(1);
}
console.log(`✓ check-faq — ${revisadas} páginas: un módulo de preguntas con ${MIN}+ preguntas, FAQPage con pregunta y respuesta iguales a lo visible.`);
