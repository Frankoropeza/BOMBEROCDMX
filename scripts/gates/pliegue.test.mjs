import assert from 'node:assert/strict';
import test from 'node:test';
import { cargarPaginas, esNoindex } from './lib.mjs';
import { fichas, porRuta } from '../../src/lib/rutas.ts';

test('el pliegue conserva el texto editorial de cada página publicada', () => {
  const productos = new Map(fichas.map(f => [f.ruta,f]));
  for (const pagina of cargarPaginas().filter(p => !esNoindex(p))) {
    const { ruta, raiz } = pagina;
    const derecha = raiz.querySelectorAll('main .hero__right p').map(p => p.text.trim());
    assert.ok(derecha.length >= 1 && derecha.length <= 2 && derecha.every(Boolean), ruta);
    const indicado = porRuta.get(ruta)?.preview?.heroDerecho;
    if (indicado) assert.deepEqual(derecha, indicado, ruta);
    const producto = productos.get(ruta);
    if (producto) {
      const nodos = raiz.querySelectorAll('script[type="application/ld+json"]')
        .flatMap(s => JSON.parse(s.text)['@graph'] ?? []);
      assert.equal(raiz.querySelector('main .intro')?.text, producto.definicion, ruta);
      assert.equal(nodos.find(n => n['@type'] === 'Product')?.description, producto.definicion, ruta);
    }
  }
});
