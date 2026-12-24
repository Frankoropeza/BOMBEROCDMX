import assert from 'node:assert/strict';
import { comprobarCascada } from './gates/cascada.mjs';
import { cargarPaginas } from './gates/lib.mjs';
import { familias } from '../src/config/catalogo.ts';
import mapa from '../src/config/mapa-keywords.json' with { type: 'json' };

const paginas = cargarPaginas();
comprobarCascada(paginas);
const { raiz } = paginas.find(p => p.ruta === '/') ?? {};
assert.ok(raiz, 'Portada compilada ausente');
const hijos = raiz.querySelector('main').childNodes.filter(n => n.nodeType === 1);
const orden = [
  'hero', 'menu', 'familias', 'detalle', 'servicios', 'razones', 'proceso',
  'cobertura', 'contenido', 'guias', 'faq', 'cta', 'cierre',
];
assert.deepEqual(hijos.map(el => el.getAttribute('data-modulo')), orden, 'Orden del contrato de portada');
const bloques = Object.fromEntries(orden.map((nombre,i) => [nombre,hijos[i]]));
assert.equal(bloques.hero.querySelectorAll('.hero__right p').length, 2);
assert.equal(bloques.hero.querySelector('picture,img,figure,video'), null);
assert.equal(bloques.menu.querySelectorAll('a').at(-1)?.getAttribute('href'), '/cotizar');
assert.deepEqual(bloques.familias.querySelectorAll('h3 a').map(a => a.getAttribute('href')), familias.map(f => '/'+f.id));
const detalles = bloques.detalle.querySelectorAll('article');
assert.equal(detalles.length, 6);
for (const detalle of detalles) {
  assert.equal(detalle.querySelectorAll('p.argumento').length, 2);
  assert.equal(new Set(detalle.querySelectorAll('img').map(img => img.getAttribute('src'))).size, 3);
}
assert.equal(bloques.servicios.querySelectorAll('li h4 a').length, 10);
assert.equal(bloques.servicios.querySelectorAll('.detalle-familia').length, 6);
assert.ok(bloques.razones.querySelectorAll('li a').length >= 4);
assert.equal(bloques.proceso.querySelectorAll('li a').length, 4);
const demarcaciones = mapa.find(p => p.ruta === '/cobertura-cdmx').preview.bloques[1].texto;
assert.ok(bloques.cobertura.text.includes(demarcaciones));
const fotos = raiz.querySelectorAll('main img');
assert.equal(fotos.length, 59);
assert.equal(new Set(fotos.map(f => f.getAttribute('src'))).size, 59);
assert.ok(fotos.every(f => f.getAttribute('loading') === 'lazy' && f.getAttribute('decoding') === 'async'));
assert.ok(bloques.familias.querySelector('img'));
for (const modulo of hijos) {
  const rotulos = modulo.querySelectorAll('.rotulo-foto').map(el => el.text.trim());
  assert.deepEqual(rotulos, modulo.querySelector('img') ? ['Imagen ilustrativa'] : []);
}
for (const enlace of raiz.querySelectorAll('.secbtn')) {
  assert.ok(enlace.querySelector('.secbtn__top')?.text.trim() && enlace.querySelector('small')?.text.trim());
  assert.equal(enlace.hasAttribute('aria-label'), false, 'La franja toma el nombre de su texto visible');
}
assert.equal(bloques.guias.querySelectorAll('h3 a').length, 4);
assert.deepEqual(bloques.faq.querySelectorAll('details').map(d => [
  d.querySelector('summary').text.trim(), d.querySelector('.faq__a').text.trim(),
]), mapa.find(p => p.ruta === '/').preview.faq);
console.log('✓ conformance — 13 módulos en orden, galerías, 10 servicios, 16 alcaldías y 8 FAQ.');
