import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { distDir } from './lib.mjs';

const hojas = raiz => raiz.querySelectorAll('link[rel="stylesheet"]').map(el => el.getAttribute('href'));

export function comprobarCascada(paginas) {
  const portada = paginas.find(p => p.ruta === '/');
  const [global, ...componentes] = hojas(portada.raiz);
  assert.match(global, /^\/_astro\/global\.[\w-]+\.css$/, 'La hoja global debe cargar primero');
  const compartida = componentes.at(-1);
  assert.ok(compartida, 'Falta la hoja compartida del layout');
  for (const { ruta, raiz } of paginas) {
    const estilos = hojas(raiz);
    if (raiz.querySelector('.cabecera')) {
      assert.equal(estilos[0], global, ruta + ': orden del CSS global');
      assert.equal(estilos.at(-1), compartida, ruta + ': orden del CSS del layout');
    } else if (ruta === '/404') {
      assert.deepEqual(estilos, [global], 'La 404 comparte el CSS del sitio');
    } else {
      assert.ok(ruta.startsWith('/referencia/') && !estilos.includes(global), ruta + ': layout inesperado');
    }
  }
  const css = readFileSync(join(distDir(), global), 'utf8').replace(/\s+/g, '');
  const base = css.indexOf('.cta-corta{display:none}');
  const movil = css.indexOf('.cta-corta{display:inline}');
  assert.ok(base >= 0 && movil > base && movil === css.lastIndexOf('.cta-corta{'), 'Cascada del CTA móvil');
  assert.match(css.slice(base, movil), /@media\((?:width<=1024px|max-width:1024px)\)\{\.cta-larga\{display:none\}$/);
  const pie = css.lastIndexOf('.footer-columns{');
  assert.ok(pie > movil && css.startsWith('.footer-columns{grid-template-columns:1fr}', pie), 'Cascada del footer móvil');
}
