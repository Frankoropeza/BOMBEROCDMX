import assert from 'node:assert/strict';
import { cargarPaginas } from './gates/lib.mjs';

const paginas = cargarPaginas();
assert.ok(paginas.length, 'Falta el HTML compilado');
for (const { ruta, raiz } of paginas) {
  assert.ok(raiz.querySelector('html[lang]'), ruta + ': falta el idioma');
  assert.equal(raiz.querySelectorAll('main').length, 1, ruta + ': main');
  assert.equal(raiz.querySelectorAll('h1').length, 1, ruta + ': h1');
  for (const img of raiz.querySelectorAll('img')) {
    assert.ok(img.hasAttribute('alt'), ruta + ': imagen sin atributo alt');
  }
  for (const enlace of raiz.querySelectorAll('a[href]')) {
    assert.ok(enlace.text.trim() || enlace.getAttribute('aria-label')?.trim() ||
      enlace.querySelector('img')?.getAttribute('alt')?.trim(), ruta + ': enlace sin nombre');
  }
  for (const detalle of raiz.querySelectorAll('details')) {
    assert.ok(detalle.querySelector('summary')?.text.trim(), ruta + ': control sin nombre');
  }
}
console.log('✓ check-a11y estático — idioma, main, H1, imágenes, enlaces y disclosures en %d HTML.', paginas.length);
