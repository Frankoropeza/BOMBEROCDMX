#!/usr/bin/env node
// npm run check:estandares — compara el catálogo fuente con el build, sin red.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const fuente = 'src/guia/desarrollo';
const dist = 'dist/desarrollo-web';
// new-site conserva el postbuild, pero retira la guía y sus rutas.
if (![fuente, 'src/pages/desarrollo-web', dist].some((ruta) => existsSync(ruta))) {
  console.log('· check-estandares — sitio sin sección de desarrollo web.');
  process.exit(0);
}

// Node 22.12 aún requiere activar explícitamente la lectura de TypeScript.
if (!process.features.typescript && !process.execArgv.includes('--experimental-strip-types')) {
  const hijo = spawnSync(process.execPath, ['--experimental-strip-types', process.argv[1]], { stdio: 'inherit' });
  process.exit(hijo.status ?? 1);
}

const errores = [];
const texto = (s) => typeof s === 'string' && s.trim().length > 0;
const fecha = (s) => texto(s) && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const formato = /^[A-Z][A-Z0-9]*-\d{3}$/; // Incluye A11Y e I18N.
const leer = (archivo) => {
  const ruta = `${dist}/${archivo}`;
  if (!existsSync(ruta)) throw new Error(`falta ${ruta}. Ejecuta npm run build.`);
  return readFileSync(ruta, 'utf8');
};

// Solo encabezados de ficha: las menciones en ejemplos y el checklist no cuentan.
const fichas = (md) => Array.from(md.matchAll(/^### (\S+) · /gm), (m) => m[1]);
function comparar(archivo, esperados, publicados) {
  const faltan = new Set(esperados);
  for (const id of publicados) {
    if (!faltan.delete(id)) errores.push(`${archivo}: ID duplicado o inesperado «${id}»`);
  }
  for (const id of faltan) errores.push(`${archivo}: falta ${id}`);
}

async function auditar() {
  const { DOCS, ESTANDARES, NIVELES, PRIORIDADES } = await import('../src/guia/desarrollo/index.ts');
  const { revision, proximaRevision } = ESTANDARES;
  const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Mexico_City' });
  if (!fecha(revision) || revision > hoy) errores.push(`revision inválida o futura: ${revision}`);
  if (!fecha(proximaRevision) || proximaRevision <= revision) {
    errores.push(`proximaRevision debe ser posterior a ${revision}: ${proximaRevision}`);
  }

  const catalogo = new Map();
  const documentos = new Set();
  if (!DOCS.length) throw new Error('catálogo vacío');
  for (const d of DOCS) {
    const slug = d.slug;
    if (!/^[a-z0-9-]+$/.test(slug) || documentos.has(slug) || ['checklist', 'estandares'].includes(slug)) {
      throw new Error(`slug inválido, reservado o duplicado: ${slug}`);
    }
    documentos.add(slug);
    if (!d.referencias?.some((f) => texto(f?.label) && texto(f.href))) errores.push(`${slug}: sin referencias válidas`);
    for (const campo of ['aceptacion', 'verificacion']) {
      if (!d[campo]?.length || !d[campo].every(texto)) errores.push(`${slug}: ${campo} incompleta`);
    }
    if (!d.requisitos.length) errores.push(`${slug}: sin requisitos`);
    for (const r of d.requisitos) {
      const { id } = r;
      if (!formato.test(id)) errores.push(`${slug}: ID inválido «${id}», se espera PREFIJO-NNN`);
      if (String(id).split('-')[0] !== d.prefijo) errores.push(`${slug}: ${id} debe usar el prefijo ${d.prefijo}`);
      if (catalogo.has(id)) errores.push(`${slug}: ID duplicado ${id} (ya en ${catalogo.get(id).categoria})`);
      for (const campo of ['titulo', 'instruccion', 'aplica', 'aceptacion', 'verifica', 'excepcion']) {
        if (!texto(r[campo])) errores.push(`${slug}/${id}: campo vacío «${campo}»`);
      }
      if (!Object.hasOwn(NIVELES, r.nivel)) errores.push(`${id}: nivel inválido «${r.nivel}»`);
      if (!Object.hasOwn(PRIORIDADES, r.prioridad)) errores.push(`${id}: prioridad inválida «${r.prioridad}»`);
      catalogo.set(id, {
        categoria: slug, titulo: r.titulo, nivel: r.nivel, prioridad: r.prioridad,
        instruccion: r.instruccion, aplicabilidad: r.aplica, aceptacion: r.aceptacion,
        verificacion: r.verifica, excepcion: r.excepcion,
      });
    }
    const ids = d.requisitos.map((r) => r.id);
    const html = leer(`${slug}.html`);
    const anclas = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]).filter((id) => formato.test(id));
    comparar(`${slug}.html`, ids, anclas);
    const md = leer(`${slug}.md`);
    comparar(`${slug}.md`, ids, fichas(md));
    const canonica = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (!canonica || !md.split('## Reglas')[0].includes(canonica)) errores.push(`${slug}.md: falta la canónica del HTML en la cabecera`);
  }

  if (existsSync(`${dist}/checklist.md`)) errores.push('checklist.md no es un documento del catálogo');
  comparar('estandares.md', catalogo.keys(), fichas(leer('estandares.md')));
  const contenido = leer('estandares.json');
  let json;
  try { json = JSON.parse(contenido); }
  catch { throw new Error('estandares.json: JSON inválido'); }
  if (!Array.isArray(json?.requisitos)) throw new Error('estandares.json: falta la lista de requisitos');
  if (json.revision !== revision || json.proximaRevision !== proximaRevision) {
    errores.push('estandares.json: las fechas de revisión difieren del catálogo');
  }
  comparar('estandares.json', catalogo.keys(), json.requisitos.map((r) => r?.id));
  for (const r of json.requisitos) {
    const esperado = catalogo.get(r?.id);
    if (!esperado) continue;
    for (const [campo, valor] of Object.entries(esperado)) {
      if (r[campo] !== valor) errores.push(`estandares.json: ${r.id} sin «${campo}» o distinto del catálogo`);
    }
  }
  if (!errores.length) console.log(`✓ check-estandares — ${DOCS.length} documentos y ${catalogo.size} requisitos en HTML, Markdown y JSON.`);
}

try { await auditar(); }
catch (error) { errores.push(`no se pudo completar la auditoría: ${error.message}`); }
if (errores.length) {
  console.error(`✗ check-estandares — ${errores.length} fallo(s):`);
  for (const error of errores) console.error(`  ${error}`);
  process.exitCode = 1;
}
