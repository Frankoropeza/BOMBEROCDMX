import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { parse } from 'node-html-parser';

const cachePaginas = new Map();

/** Devuelve el directorio de salida absoluto. */
export function distDir() {
  return resolve(process.env.GATES_DIST ?? 'dist');
}

/** Lista archivos HTML de forma recursiva. */
export function listarHtml(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const archivo = resolve(dir, entrada.name);
    if (entrada.isDirectory()) return listarHtml(archivo);
    return entrada.name.endsWith('.html') ? [archivo] : [];
  });
}

/** Convierte un archivo HTML en su URL pública. */
export function rutaDeArchivo(dir, file) {
  const partes = relative(dir, file).split(sep);
  const nombre = partes.pop();
  if (nombre === 'index.html') return '/' + partes.join('/');
  return `/${[...partes, nombre.replace(/\.html$/, '')].join('/')}`;
}

/** Carga y parsea una página, conservando un caché por archivo. */
export function cargarPagina(file, dir = distDir()) {
  const llave = `${resolve(dir)}:${resolve(file)}`;
  if (!cachePaginas.has(llave)) {
    const html = readFileSync(file, 'utf8');
    cachePaginas.set(llave, {
      file,
      ruta: rutaDeArchivo(dir, file),
      html,
      bytes: Buffer.byteLength(html),
      raiz: parse(html),
    });
  }
  return cachePaginas.get(llave);
}

/** Indica si una página no debe indexarse. */
export function esNoindex(pagina) {
  const robots = pagina.raiz.querySelectorAll('meta[name="robots" i]');
  return (

    robots.some((meta) => /\bnoindex\b/i.test(meta.getAttribute('content') ?? ''))
  );
}

/** Extrae texto perceptible, excluyendo elementos no visibles. */
export function textoVisible(nodo, { excluirCitas = false, excluirSelectores = [] } = {}) {
  if (!nodo) return '';
  const copia = parse(nodo.toString());
  const selectores = ['script', 'style', 'template', 'noscript'];
  if (excluirCitas) selectores.push('[data-cita]');
  selectores.push(...excluirSelectores);
  copia.querySelectorAll(selectores.join(',')).forEach((elemento) => elemento.remove());
  return copia.text.replace(/\s+/g, ' ').trim();
}
/** Crea el contenedor uniforme de un gate. */
export function crearResultado(nombre) {
  return { nombre, errores: [], avisos: [] };
}
/** Añade un hallazgo al resultado de un gate. */
export function reportar(resultado, nivel, ruta, mensaje) {
  resultado[nivel].push(`${ruta} — ${mensaje}`);
}
/** Devuelve todas las páginas de una salida. */
export function cargarPaginas(dir = distDir()) {
  return listarHtml(dir).map((file) => cargarPagina(file, dir));
}
