// ============================================================================
// scripts/lib/con07.mjs — medición ÚNICA del estándar editorial (regla CON-07).
// ----------------------------------------------------------------------------
// La usan dos consumidores, y por eso vive aquí:
//   • scripts/check-articulos.mjs — gate del build de ESTE sitio.
//   • scripts/auditar-blog-flota.mjs — auditoría de los sitios de la flota.
// Mientras cada uno medía por su cuenta, el gate decía «70 artículos en orden» y
// el auditor «uno sin En corto» sobre el MISMO archivo (el gate acepta `:::corto`
// y el auditor buscaba el texto literal). Un auditor que no mide igual que el
// gate no sirve para decidir qué homologar.
//
// Lo que NO se mide a propósito: la longitud del artículo. Google dice que no hay
// un número de palabras recomendado, así que cualquier umbral sería inventado.
// ============================================================================

export const LIMITES = { MIN_NEGRITAS: 8, MAX_NEGRITAS: 40, MIN_H2: 6, MIN_FAQS: 4, MAX_PALABRAS_NEGRITA: 12, MAX_MEDIDA_CH: 80 };

/** Las tres claves con que la flota escribe una pregunta de FAQ en el frontmatter. */
export const CLAVES_FAQ = ['question', 'pregunta', 'q'];

/** Parte un artículo en frontmatter + cuerpo. Devuelve null si no tiene frontmatter. */
export function partir(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return m ? { fm: m[1], cuerpo: m[2] } : null;
}

/**
 * Perfil de medición. El gate del build usa `gate` y mide lo que midió siempre;
 * el auditor de la flota usa `flota`, que acepta las variantes que existen en
 * sitios no homologados (otra clave de FAQ, `publicado: false`, `:::fuentes`).
 * Separarlos es la única forma de que el auditor pueda leer 75 sitios SIN
 * aflojar el gate de este repo por el camino.
 */
export const PERFILES = {
  // `medidaFlexible` también en el gate: el gate original aceptaba la medida
  // envuelta (`max-width: min(var(--container-prose), 72ch)`), que es la forma
  // canónica de DIS-23. Ponerlo estricto fue un endurecimiento accidental de la
  // extracción y hacía fallar a los sitios que ya la escriben bien.
  gate:  { claveFaq: 'question', borradorPublicado: false, fuentesFlexible: false, imagenesEnEtiqueta: false, medidaFlexible: true, faqEnCuerpo: false },
  // La flota tiene sitios que publican las preguntas en el CUERPO, bajo
  // «## Preguntas frecuentes», y las suben al módulo al renderizar. Medirlas
  // solo en el frontmatter marcaba «0 preguntas» en artículos que sí las
  // responden, y contaba esa sección como prosa llena de negritas.
  flota: { claveFaq: null,       borradorPublicado: true,  fuentesFlexible: true,  imagenesEnEtiqueta: true,  medidaFlexible: true, faqEnCuerpo: true },
};

export const esBorrador = (fm, { borradorPublicado = false } = {}) =>
  /^draft:\s*true/m.test(fm) || (borradorPublicado && /^publicado:\s*false/m.test(fm));

/**
 * El cuerpo sin bloques de código: ahí no se marca ni se cuenta nada.
 * NO se quitan los bloques indentados con cuatro espacios: en Markdown eso
 * también es una lista anidada, y quitarlas borraba prosa real.
 */
export const sinCodigo = (cuerpo) => cuerpo.replace(/```[\s\S]*?```/g, '');

/** Cuántas preguntas declara el frontmatter, con la clave que use el sitio. */
/**
 * El bloque de la lista `faqs:` dentro del frontmatter, sin lo que venga
 * después. Contar en todo el frontmatter daba de más: cualquier otra lista
 * con un campo `question` sumaba como pregunta.
 */
function bloqueFaqs(fm) {
  // La flota escribe la lista con varios nombres: `faqs:`, `faq:`, `preguntas:`
  // y, dentro del bloque `schema:` de un FAQPage, `questions:`. Exigir `faqs:`
  // devolvía «0 preguntas» en sitios enteros que sí las publican.
  const m = fm.match(/^(\s*)(?:faqs?|preguntas|questions)\s*:[^\n]*\n([\s\S]*)$/m);
  if (!m) return '';
  const sangria = m[1].length;
  const resto = [];
  for (const linea of m[2].split('\n')) {
    if (!linea.trim()) { resto.push(linea); continue; }
    const indent = linea.length - linea.trimStart().length;
    // Otra clave del frontmatter al mismo nivel (o menor) cierra la lista.
    if (indent <= sangria && /^[\s]*[\w$-]+\s*:/.test(linea) && !/^\s*-/.test(linea)) break;
    resto.push(linea);
  }
  return resto.join('\n');
}

export function contarFaqs(fm, claves = CLAVES_FAQ) {
  const bloque = bloqueFaqs(fm);
  if (!bloque) return 0;
  let n = 0;
  // La sangría del guion NO es obligatoria en YAML: `faqs:` seguido de
  // `- question:` en la columna cero es válido y se usa en la flota. Exigir
  // espacio delante contaba cero preguntas en artículos que traían ocho.
  for (const k of claves) n += (bloque.match(new RegExp(`^\\s*-\\s*${k}:`, 'gm')) || []).length;
  return n;
}

/** Qué clave de FAQ usa de verdad un corpus (la más frecuente). */
export function claveFaqDominante(frontmatters) {
  const conteo = Object.fromEntries(CLAVES_FAQ.map((k) => [k, 0]));
  for (const fm of frontmatters) for (const k of CLAVES_FAQ) conteo[k] += (fm.match(new RegExp(`^\\s+-\\s*${k}:`, 'gm')) || []).length;
  const [mejor] = Object.entries(conteo).sort((a, b) => b[1] - a[1]);
  return mejor[1] > 0 ? mejor[0] : null;
}

/**
 * Revisa UN artículo. Devuelve { borrador } si no se publica, o
 * { problemas[], negritas, h2 } con todo lo que le falta para CON-07.
 * `claveFaq` permite medir sitios que no usan `question`.
 * `clavesFrontmatter` son las obligatorias del sitio (la plantilla pide 4).
 */
// Celdas de una fila de tabla. La barra escapada (`\\|`) es texto dentro de la
// celda, no separador: partir por ella rompía la primera celda en dos y
// señalaba una negrita «fuera de la primera celda» que no existía.
function celdasDeFila(linea) {
  const l = linea.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  return l.split(/(?<!\\)\|/);
}

const SEPARADOR_TABLA = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/;

// Índices de las líneas que son fila de tabla, con o sin barras exteriores.
function tablasDe(texto) {
  const lineas = texto.split('\n');
  const filas = new Set();
  lineas.forEach((l, i) => {
    if (!SEPARADOR_TABLA.test(l) || i === 0) return;
    filas.add(i - 1);
    filas.add(i);
    for (let j = i + 1; j < lineas.length && lineas[j].trim() && /(?<!\\)\|/.test(lineas[j]); j++) filas.add(j);
  });
  return filas;
}

export function analizarArticulo(raw, opciones = {}) {
  const { claveFaq = null, clavesFrontmatter = ['title:', 'description:', 'heroImage:', 'pubDate:'],
          borradorPublicado = false, fuentesFlexible = false, imagenesEnEtiqueta = false,
          faqEnCuerpo = false } = { ...PERFILES.gate, ...opciones };
  const partes = partir(raw);
  if (!partes) return { problemas: ['sin frontmatter'], negritas: 0, h2: 0 };
  const { fm, cuerpo } = partes;
  if (esBorrador(fm, { borradorPublicado })) return { borrador: true };

  // La sección «## Preguntas frecuentes» del cuerpo no es prosa del artículo:
  // es el módulo de preguntas escrito en Markdown. Se mide aparte.
  const SECCION_FAQ = /^## Preguntas frecuentes[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m;
  const bloqueFaq = faqEnCuerpo ? (cuerpo.match(SECCION_FAQ)?.[1] ?? '') : '';
  // Dos formas de escribir la pregunta en el cuerpo: párrafo en negrita
  // («**¿…?**») y encabezado de tercer nivel («### ¿…?»). Contar solo la
  // primera daba «0 preguntas» en sitios enteros que sí las publican.
  const faqsDelCuerpo = bloqueFaq
    ? [...bloqueFaq.matchAll(/^(?:\*\*(¿[^\n]+?)\*\*|#{3,4}\s*(¿[^\n]+))$/gm)].length
    : 0;
  const prosa = sinCodigo(faqEnCuerpo ? cuerpo.replace(SECCION_FAQ, '') : cuerpo);
  // Qué líneas son fila de tabla. GFM admite tablas sin barras exteriores, así
  // que no basta con que la línea empiece por «|»: una tabla es la línea que
  // precede a un separador («--- | ---») y las que la siguen hasta el corte.
  const filasDeTabla = tablasDe(prosa);
  const problemas = [];

  // La negrita se cuenta en el texto corrido, no dentro de las tablas: la
  // primera celda de cada fila va en negrita por la regla de la tabla (GFM no
  // tiene cabecera de fila), así que contarla castigaba justo al artículo que
  // sí publica su comparativa —una tabla de 30 filas gastaba el presupuesto
  // entero de marcas—.
  const prosaSinTablas = prosa
    .split('\n')
    .filter((_, i) => !filasDeTabla.has(i))
    .join('\n');
  const negritas = (prosaSinTablas.match(/\*\*[^*\n]+\*\*/g) || []).length;
  if (negritas < LIMITES.MIN_NEGRITAS) problemas.push(`${negritas} negritas (mínimo ${LIMITES.MIN_NEGRITAS}: sin ellas el texto no se puede escanear)`);
  if (negritas > LIMITES.MAX_NEGRITAS) problemas.push(`${negritas} negritas (máximo ${LIMITES.MAX_NEGRITAS}: si todo resalta, nada resalta)`);
  if ((prosa.match(/\*\*/g) || []).length % 2 !== 0) problemas.push('`**` desbalanceado');

  const h2 = (prosa.match(/^## /gm) || []).length;
  if (h2 < LIMITES.MIN_H2) problemas.push(`${h2} H2 (mínimo ${LIMITES.MIN_H2})`);

  // Tres formas válidas mientras se migra el blog al dialecto (OFM): la nueva
  // (`:::comparativa`, `:::corto`), la tabla GFM suelta y la tabla en HTML que
  // varios artículos ya traían. La cita «En corto» sigue valiendo como resumen.
  const hayTabla =
    tablasDe(prosa).size > 0 || /^:::comparativa\b/m.test(prosa) || /<table\b/i.test(prosa);
  if (!hayTabla) problemas.push('sin tabla comparativa (:::comparativa)');
  if (!/^> \*\*En corto\*\*/m.test(prosa) && !/^:::corto\b/m.test(prosa)) problemas.push('sin resumen de apertura (:::corto)');
  const tieneFuentes = fuentesFlexible
    ? /^#{2,3} Fuentes/m.test(prosa) || /^:::fuentes\b/m.test(prosa)
    : /^## Fuentes/m.test(prosa);
  if (!tieneFuentes) problemas.push('sin sección de fuentes');

  const faqs = contarFaqs(fm, claveFaq ? [claveFaq] : CLAVES_FAQ) + faqsDelCuerpo;
  if (faqs < LIMITES.MIN_FAQS) problemas.push(`${faqs} preguntas en faqs (mínimo ${LIMITES.MIN_FAQS})`);

  // Imágenes del cuerpo: toda captura necesita alt descriptivo, también en MDX.
  for (const img of cuerpo.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
    if (!img[1].trim()) problemas.push(`imagen sin alt: ${img[2]}`);
  }
  for (const et of (imagenesEnEtiqueta ? cuerpo.matchAll(/<(img|Image|Img)\b([^>]*)>/g) : [])) {
    const attrs = et[2];
    const alt = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/);
    if (!alt) problemas.push(`<${et[1]}> del cuerpo sin alt`);
    else if (alt[1] !== undefined && !alt[1].trim()) problemas.push(`<${et[1]}> del cuerpo con alt vacío`);
    else if (alt[2] !== undefined && !alt[2].trim()) problemas.push(`<${et[1]}> del cuerpo con alt vacío`);
  }

  for (const clave of clavesFrontmatter) if (!fm.includes(clave)) problemas.push(`frontmatter sin ${clave}`);

  // DÓNDE se marca: una negrita mal puesta estorba más que la falta de negritas.
  const desplazamiento = fm.split('\n').length + 2;
  // Qué líneas son fila de tabla. GFM admite tablas sin barras exteriores, así
  // que no basta con que la línea empiece por «|»: una tabla es la línea que
  // precede a un separador («--- | ---») y las que la siguen hasta el corte.
  let enCodigo = false;
  // `prosa` ya excluye la sección «## Preguntas frecuentes» cuando el sitio
  // publica ahí sus preguntas: marcarlas como «párrafo que abre en negrita»
  // señalaba 328 defectos inexistentes en un solo sitio.
  prosa.split('\n').forEach((l, i) => {
    if (l.trim().startsWith('```')) { enCodigo = !enCodigo; return; }
    if (enCodigo) return;
    const marcas = [...l.matchAll(/\*\*([^*\n]+)\*\*/g)];
    if (!marcas.length) return;
    const linea = i + desplazamiento;
    if (l.startsWith('#')) problemas.push(`línea ${linea}: negrita dentro de un encabezado`);
    if (filasDeTabla.has(i)) {
      // La PRIMERA celda puede ir en negrita: GFM no tiene cabecera de fila y
      // esa marca es la que la sustituye. Quitarla deja la tabla sin eje de
      // lectura —se comprobó en un sitio con 131 filas así—. En las demás
      // celdas la retícula ya destaca y la negrita sobra.
      const celdas = celdasDeFila(l);
      if (celdas.slice(1).some((c) => /\*\*[^*]+\*\*/.test(c))) {
        problemas.push(`línea ${linea}: negrita dentro de una tabla, fuera de la primera celda`);
      }
    }
    if (!filasDeTabla.has(i) && /^\*\*[^*]+\*\*[ ,.:—]/.test(l.trim()) && !/^> \*\*En corto\*\*/.test(l.trim())) {
      problemas.push(`línea ${linea}: párrafo que empieza con negrita a modo de encabezado («${marcas[0][1].slice(0, 40)}»)`);
    }
    for (const n of marcas) {
      const palabras = n[1].trim().split(/\s+/).length;
      if (palabras > LIMITES.MAX_PALABRAS_NEGRITA) problemas.push(`línea ${linea}: negrita de ${palabras} palabras (marca 2–6, no la frase entera)`);
      if (/\]\(|\[/.test(n[1])) problemas.push(`línea ${linea}: negrita que envuelve un enlace (el enlace ya tiene su señal)`);
    }
  });
  if (/\*\*/.test(fm)) problemas.push('negritas en el frontmatter (las FAQ no se marcan)');

  return { problemas, negritas, h2 };
}

/** La apertura del artículo, para revisión editorial (CON-07 pide algo comprobable). */
export function aperturaDe(cuerpo) {
  const prosa = sinCodigo(cuerpo)
    .replace(/^:::[\s\S]*?^:::\s*$/gm, '')   // bloques de directiva (:::corto…)
    .replace(/^>.*$/gm, '')                   // citas (el «En corto» de antes)
    .replace(/^#{1,6} .*$/gm, '')
    .replace(/^import .*$/gm, '')
    .replace(/^<[^>]+>\s*$/gm, '');
  return (prosa.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p.length > 60) ?? '').slice(0, 300);
}

/** Fórmula hipotética clonada al abrir (19 de 68 artículos medidos en 2026-11). */
export const APERTURA_CLONADA = /^[«"'¡¿\s]*(piensa\b|imagina|imaginemos|imagínate|visualiza|supongamos|supón|pongamos|digamos que)/i;

/** Medida de lectura del CSS global (WCAG 2.2 SC 1.4.8 pide 80ch como máximo). */
export function medidaLectura(css, { medidaFlexible = false } = {}) {
  if (!css) return { problema: 'sin src/styles/typography.css' };
  // El gate exige la forma canónica `max-width: <n>ch`; el auditor la acepta
  // envuelta (min()/clamp()) porque en la flota aparece de las dos formas.
  const m = medidaFlexible ? css.match(/max-width:[^;]*?(\d+)ch/) : css.match(/max-width:\s*(\d+)ch/);
  if (!m) return { problema: 'el texto corrido no tiene medida de lectura (max-width en ch)' };
  const ch = Number(m[1]);
  return ch > LIMITES.MAX_MEDIDA_CH ? { problema: `medida de ${ch}ch (WCAG 2.2 SC 1.4.8 pide ${LIMITES.MAX_MEDIDA_CH} como máximo)`, ch } : { ch };
}
