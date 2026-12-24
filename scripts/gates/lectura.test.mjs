import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'node-html-parser';
import { revisarLectura } from './lectura.mjs';
import { distribuirParrafos } from '../../src/lib/parrafos-hero.ts';
import { cargarPaginas } from './lib.mjs';

test('cada página pública conserva cuerpo tras los H2 y oraciones únicas', () => {
  const errores = cargarPaginas().filter(p => !p.ruta.startsWith('/referencia/'))
    .flatMap(p => revisarLectura(p.raiz.querySelector('main')).map(e => p.ruta + ' — ' + e));
  assert.deepEqual(errores, []);
});
test('rechaza H2 antes de otro título, al final de sección y prosa repetida', () => {
  for (const html of ['<h2>Equipo</h2><h3>Tipo</h3><p>Texto.</p>', '<section><h2>Equipo</h2></section><p>Fuera.</p>']) {
    assert.equal(revisarLectura(parse(html)).length, 1);
  }
  const frase = 'El texto de este ejemplo tiene siete palabras.';
  assert.equal(revisarLectura(parse('<p>'+frase+'</p><p>'+frase+'</p>')).length,1);
  assert.equal(revisarLectura(parse('<p>'+frase+'</p><details><summary>Consulta</summary><div>'+frase+'</div></details>')).length,1);
  assert.deepEqual(revisarLectura(parse('<p>'+frase+'</p><table><tr><td>'+frase+'</td></tr></table><blockquote>'+frase+'</blockquote>')),[]);
});
test('el párrafo se traslada solo si la sección conserva treinta palabras', () => {
  const parrafo = '<p>Un párrafo ya publicado con suficientes palabras para el pliegue.</p>';
  const cuerpo = (n) => '<section><h2>Equipo</h2>'+parrafo+'<p>'+Array(n).fill('dato').join(' ')+'</p></section>';
  assert.equal(distribuirParrafos(cuerpo(29)).derecha,'');
  assert.equal(distribuirParrafos(cuerpo(30)).derecha,parrafo);
});
