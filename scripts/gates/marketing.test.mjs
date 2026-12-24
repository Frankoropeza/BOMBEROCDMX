import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'node-html-parser';
import { cargarPaginas, textoVisible } from './lib.mjs';
import { kicker } from '../../src/config/plantillas.ts';
import { fichas } from '../../src/lib/rutas.ts';

function enlacesLlms(texto, sitemap) {
  const enlaces = texto.match(/https?:\/\/[^\s)]+/g) ?? [];
  for (const href of enlaces) assert.ok(sitemap.has(href), 'URL fuera del sitemap: ' + href);
  return new Set(enlaces).size;
}
function comprobarTexto(main, esperado, anteriores) {
  assert.ok(!textoVisible(main).includes('BOMBERO CDMX'), 'Marca en mayúsculas');
  if (esperado) assert.equal(main.querySelector('.etiqueta')?.text.trim(), esperado, 'Kicker de plantilla');
  for (const q of main.querySelectorAll('.faq__q')) {
    const pregunta = q.text.trim().toLocaleLowerCase('es-MX');
    assert.ok(!anteriores.has(pregunta), 'Pregunta repetida: ' + pregunta);
    anteriores.add(pregunta);
  }
}
test('llms.txt y el contenido editorial corresponden a las rutas del sitemap', () => {
  const urls = new Set(parse(readFileSync('dist/sitemap.xml','utf8')).querySelectorAll('loc').map(n => n.text));
  assert.equal(enlacesLlms(readFileSync('dist/llms.txt','utf8'), urls),36);
  const rutas = new Set([...urls].map(u => new URL(u).pathname));
  const anteriores = new Set();
  for (const {ruta,raiz} of cargarPaginas().filter(p => rutas.has(p.ruta))) {
    comprobarTexto(raiz.querySelector('main'), ruta === '/' ? null : kicker(ruta,fichas.some(f => f.ruta === ruta)), anteriores);
  }
});
test('el gate detecta URL ajena, marca en mayúsculas, kicker incorrecto y FAQ duplicada', () => {
  assert.throws(() => enlacesLlms('- [Prueba](https://example.org/fuera)',new Set()),/fuera del sitemap/);
  assert.throws(() => comprobarTexto(parse('<p>BOMBERO CDMX</p>'),null,new Set()),/mayúsculas/);
  assert.throws(() => comprobarTexto(parse('<span class="etiqueta">Otro</span>'),'Servicio · CDMX',new Set()),/Kicker/);
  assert.throws(() => comprobarTexto(parse('<summary class="faq__q">¿Equipo?</summary>'),null,new Set(['¿equipo?'])),/repetida/);
});
