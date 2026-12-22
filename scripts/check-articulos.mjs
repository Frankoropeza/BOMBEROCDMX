// ============================================================================
// check-articulos.mjs — Gate del ESTÁNDAR EDITORIAL del blog (regla CON-07).
// ----------------------------------------------------------------------------
// Revisa los .mdx de src/content/articulos (la fuente, no el HTML) y falla si un
// artículo no llega al estándar de la plantilla. QUÉ se mide y POR QUÉ vive en
// scripts/lib/con07.mjs, que es la misma medición que usa el auditor de la flota
// (scripts/auditar-blog-flota.mjs): el gate y la auditoría no pueden discrepar
// sobre el mismo archivo.
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { analizarArticulo, claveFaqDominante, medidaLectura, partir, PERFILES } from './lib/con07.mjs';

const DIR = 'src/content/articulos';

if (!fs.existsSync(DIR)) {
  console.log('✓ check-articulos — el sitio no tiene colección de artículos.');
  process.exit(0);
}

const archivos = fs.readdirSync(DIR).filter((f) => f.endsWith('.mdx') || f.endsWith('.md'));
const fuentes = archivos.map((f) => fs.readFileSync(path.join(DIR, f), 'utf8'));
const claveFaq = claveFaqDominante(fuentes.map((raw) => partir(raw)?.fm ?? ''));

const fallos = [];
let revisados = 0;

archivos.forEach((f, i) => {
  const { borrador, problemas } = analizarArticulo(fuentes[i], { claveFaq });
  if (borrador) return;
  revisados++;
  if (problemas.length) fallos.push(`  ${f} — ${problemas.join('; ')}`);
});

// Medida de lectura: el CSS global debe acotar el texto corrido (WCAG 2.2 SC 1.4.8).
// Vive en `.prosa--medida` (DIS-23) y se acepta envuelta en min()/clamp().
const css = fs.existsSync('src/styles/typography.css') ? fs.readFileSync('src/styles/typography.css', 'utf8') : '';
const medida = medidaLectura(css, PERFILES.gate);
if (medida.problema) fallos.push(`  src/styles/typography.css — ${medida.problema}`);

if (fallos.length) {
  // `process.exit` corta la escritura pendiente cuando la salida va a una
  // tubería: el informe aparecía recortado y el conteo real quedaba oculto.
  // Con `exitCode` el proceso termina solo, ya vaciada la salida.
  console.error(`✗ check-articulos — ${fallos.length} problema(s) en ${revisados} artículos (regla CON-07):\n${fallos.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`✓ check-articulos — ${revisados} artículos: palabras clave resaltadas, estructura completa, imágenes con alt y medida de lectura dentro de WCAG.`);
}
