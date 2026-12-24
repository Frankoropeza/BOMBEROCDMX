import assert from 'node:assert/strict';
import test from 'node:test';
import { parse } from 'node-html-parser';
import { comprobarImagenes } from './imagenes.mjs';
test('rechaza leyendas visibles, imágenes sin registro y licencias ausentes', () => {
  for (const texto of ['Imagen ilustrativa','Ilustración generada con IA.','Imagen generada por inteligencia artificial']) {
    assert.throws(() => comprobarImagenes(parse('<p>' + texto + '</p>'),'/prueba'));
  }
  const foto = parse('<img data-foto="catalogo/prueba" data-origen="ia" alt="Extintor de prueba">');
  assert.throws(() => comprobarImagenes(foto,'/prueba',{}),/sin procedencia/);
  assert.throws(() => comprobarImagenes(foto,'/prueba',{'catalogo/prueba':{origen:'ia',alt:'Extintor de prueba'}}),/sin procedencia/);
});
