import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, normalize, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import postcss from 'postcss';
import colores from 'color-name';
import ts from 'typescript';

function archivos(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const ruta = join(dir, e.name);
    return e.isDirectory() ? archivos(ruta) : [ruta];
  });
}

const literal = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|lch|oklab|lab|color)\s*\(/i;
function colorFijo({ prop, value }) {
  if (prop.startsWith('font') || prop === 'content' || prop.startsWith('animation')) return false;
  const valor = value.replace(/url\([^)]*\)|"[^"]*"|'[^']*'|--[\w-]+/g, '');
  return literal.test(valor) || (valor.match(/[a-z-]+/gi) ?? []).some(v => Object.hasOwn(colores, v.toLowerCase()));
}

export function revisar(root) {
  const problemas = [];
  const fuentes = new Map();
  const rutas = [...archivos(join(root, 'src')), ...archivos(join(root, 'scripts')), ...archivos(join(root, 'public')),
    ...['astro.config.mjs','package.json','tsconfig.json'].map(f => join(root, f)).filter(existsSync)];
  for (const ruta of rutas.filter(f => /\.(?:[cm]?[jt]s|astro|css|mdx?|json|html|svg)$/.test(f))) {
    const archivo = relative(root, ruta);
    const texto = readFileSync(ruta, 'utf8');
    const lineas = texto.split('\n').length - Number(texto.endsWith('\n'));
    if (lineas > 300) problemas.push(archivo + ': ' + lineas + ' líneas');
    if (archivo.startsWith('src/') && /\.(?:astro|ts|mdx?)$/.test(archivo)) fuentes.set(ruta, texto);
    const estilos = archivo.endsWith('.css') ? [texto] : archivo.endsWith('.astro')
      ? [...texto.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]) : [];
    if (archivo === 'src/styles/tokens.css') continue;
    for (const hoja of estilos) postcss.parse(hoja, { from: ruta }).walkDecls(d => {
      if (colorFijo(d)) problemas.push(archivo + ': color fuera de tokens en ' + d.toString());
    });
  }
  const usados = new Set();
  function visitar(ruta) {
    if (usados.has(ruta) || !fuentes.has(ruta)) return;
    usados.add(ruta);
    const texto = fuentes.get(ruta);
    const js = ruta.endsWith('.astro') ? texto.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '' : texto;
    for (const { fileName } of ts.preProcessFile(js, true, true).importedFiles) {
      const destino = fileName.startsWith('@') ? join(root, 'src', fileName.slice(1)) : resolve(dirname(ruta), fileName);
      for (const ext of ['', '.ts', '.astro']) visitar(normalize(destino + ext));
    }
  }
  for (const ruta of fuentes.keys()) if (relative(root, ruta).startsWith('src/pages/')) visitar(ruta);
  for (const ruta of fuentes.keys()) if (relative(root, ruta).startsWith('src/components/') && ruta.endsWith('.astro') && !usados.has(ruta))
    problemas.push(relative(root, ruta) + ': componente sin uso');
  return problemas;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problemas = revisar(resolve('.'));
  for (const fallo of problemas) console.error(fallo);
  if (problemas.length) process.exitCode = 1;
  else console.log('✓ Calidad del código: archivos, componentes alcanzables y colores.');
}
