#!/usr/bin/env node
// Guardia de public/_redirects para Cloudflare Pages (2026-11-30, v2: domain-level = aviso, no dinámica).
//
// Pages descarta EN SILENCIO las reglas que no caben en su cupo. A partir de la
// primera regla dinámica (con * o :placeholder), cada regla posterior —aunque
// sea estática— consume el cupo de 100 dinámicas. En rentadeiluminacion.com eso
// dejó 45 reglas muertas (404 en vivo) hasta 2026-11-30.
//
// Falla el build si:
//   1. hay una regla estática después de la primera dinámica,
//   2. se pasan los límites (2,000 estáticas / 100 dinámicas),
//   3. hay orígenes duplicados (gana el primero; el segundo es ruido),
//   4. una regla usa un código distinto de 301/302/303/307/308.
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'dist/_redirects';
const lines = readFileSync(file, 'utf8').split('\n');
const errors = [];
const warnings = [];
const seen = new Map();
let firstDynamic = null;
let statics = 0;
let dynamics = 0;

lines.forEach((raw, i) => {
  const line = raw.trim();
  if (!line || line.startsWith('#')) return;
  const [src, dest, code = '301'] = line.split(/\s+/);
  const n = i + 1;
  if (!dest) {
    errors.push(`L${n}: regla sin destino → ${line}`);
    return;
  }
  // Reglas domain-level (https://…): Pages las ignora y no ocupan cupo. Se avisan, no cuentan.
  if (/^https?:/.test(src)) {
    warnings.push(`L${n}: regla domain-level ignorada por Pages (usar Redirect Rule de la zona) → ${src}`);
    return;
  }
  const dynamic = src.includes('*') || /\/:[A-Za-z]/.test(src);
  if (dynamic) {
    dynamics += 1;
    firstDynamic ??= n;
  } else {
    statics += 1;
    if (firstDynamic) errors.push(`L${n}: estática después de la dinámica de L${firstDynamic} → ${src}`);
  }
  if (!['301', '302', '303', '307', '308', '200'].includes(code)) {
    errors.push(`L${n}: código ${code} no soportado por Pages → ${src}`);
  }
  if (seen.has(src)) errors.push(`L${n}: origen duplicado (ya en L${seen.get(src)}) → ${src}`);
  else seen.set(src, n);
});

if (statics > 2000) errors.push(`${statics} estáticas (máx. 2,000)`);
if (dynamics > 100) errors.push(`${dynamics} dinámicas (máx. 100)`);

if (warnings.length) console.warn(`⚠ ${warnings.length} aviso(s):\n  ` + warnings.join('\n  '));
console.log(`_redirects: ${statics} estáticas, ${dynamics} dinámicas (primera dinámica en L${firstDynamic ?? '—'})`);
if (errors.length) {
  console.error(`✖ ${errors.length} problema(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log('✔ orden y límites correctos');
