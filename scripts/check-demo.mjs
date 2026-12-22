#!/usr/bin/env node
// check-demo.mjs — Gate de datos placeholder/demo (compuerta predeploy).
// Revisa la configuración, el contenido y las plantillas que generan las páginas. Falla (exit 1) si hay placeholders que no deben
// llegar a producción. Origen: docs/guias/05-fabrica «compuertas predeploy».
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TARGETS = ['src/config', 'src/content', 'src/pages', 'src/components'];
const SENTINELS = [
  [/\[\s*pendiente\b/i, 'marcador pendiente'],
  [/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i, 'contacto no autorizado'],
  [/(?:tel:|wa\.me\/)\+?\d|(?<![\w/.-])(?:\+?52[ -]?)?\(?\d{2,3}\)?[ -]?\d{3,4}[ -]?\d{4}\b/i, 'contacto no autorizado'],
  [/\bPENDIENTE\b/, 'dato del negocio pendiente'],
  [/TODO/,                  'marcador TODO'],
  [/0000\s?0000/,           'teléfono placeholder'],
  [/52550{6,}/,             'WhatsApp placeholder'],
  [/\b00000\b/,             'código postal placeholder'],
  [/Av\.\s?Demo/i,          'dirección demo'],
  [/ejemplos\.mx/i,         'dominio plantilla'],
  [/plantilla-gu[ií]a/i,    'texto plantilla-guía'],
  [/DEMO de la plantilla/i, 'texto DEMO'],
];

// Fuera de los datos del negocio, la plantilla también deja huellas en archivos
// públicos y de deploy (llms.txt, robots, manifest, dominio del gate en
// deploy.yml). Ahí solo se buscan marcas de PLANTILLA, no TODO/NAP.
const EXTRA_TARGETS = ['public/robots.txt', 'public/llms.txt', 'public/site.webmanifest',
  'astro.config.mjs', '.github/workflows/deploy.yml'];
const TEMPLATE_SENTINELS = SENTINELS.filter(([, label]) => /plantilla|DEMO/.test(label));

function files(t, acc = []) {
  if (!fs.existsSync(t)) return acc;
  const st = fs.statSync(t);
  if (st.isFile()) { acc.push(t); return acc; }
  for (const e of fs.readdirSync(t, { withFileTypes: true })) {
    const p = path.join(t, e.name);
    if (e.isDirectory()) files(p, acc);
    else if (/\.(ts|md|mdx|json|astro)$/.test(e.name)) acc.push(p);
  }
  return acc;
}

const hits = [];
const archivoContacto = 'src/config/site.ts';
const { CONTACT } = await import(pathToFileURL(path.resolve(archivoContacto)).href);
for (const campo of ['telefono', 'whatsapp', 'email', 'direccion', 'horario', 'razonSocial']) {
  if (CONTACT[campo]?.trim()) hits.push({ f: archivoContacto, n: 1, label: 'contacto no autorizado', text: campo });
}
for (const t of TARGETS)
  for (const f of files(t)) {
    fs.readFileSync(f, 'utf8').split('\n').forEach((ln, i) => {
      for (const [re, label] of SENTINELS)
        if (re.test(ln)) hits.push({ f, n: i + 1, label, text: ln.trim().slice(0, 90) });
    });
  }

for (const f of EXTRA_TARGETS) {
  if (!fs.existsSync(f)) continue;
  fs.readFileSync(f, 'utf8').split('\n').forEach((ln, i) => {
    for (const [re, label] of TEMPLATE_SENTINELS)
      if (re.test(ln)) hits.push({ f, n: i + 1, label, text: ln.trim().slice(0, 90) });
  });
}

if (!hits.length) { console.log('✓ check:demo — sin datos placeholder. Listo para publicar.'); process.exit(0); }
console.error(`✗ check:demo — ${hits.length} marcador(es) pendiente(s) en datos del negocio:\n`);
for (const h of hits) console.error(`  ${h.f}:${h.n}  [${h.label}]  ${h.text}`);
console.error('\nRetira el marcador o contacto no autorizado y re-corre `npm run check:demo`.');
process.exit(1);
