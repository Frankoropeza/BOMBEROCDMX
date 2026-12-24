import assert from 'node:assert/strict';
import registros from '../../src/config/imagenes.json' with { type: 'json' };
import { textoVisible } from './lib.mjs';

export function comprobarImagenes(raiz, ruta, catalogo = registros) {
  assert.doesNotMatch(textoVisible(raiz), /imagen ilustrativa|(?:ilustración|imagen|fotografía) generada (?:con|por) (?:IA|inteligencia artificial)/iu, ruta);
  for (const img of raiz.querySelectorAll('img')) {
    const clave = img.getAttribute('data-foto');
    const registro = catalogo[clave];
    assert.ok(registro && registro.origen && registro.licencia, ruta + ': imagen sin procedencia: ' + clave);
    for (const campo of ['origen','licencia']) assert.equal(img.getAttribute('data-' + campo),registro[campo],ruta + ': ' + campo);
    assert.equal(img.getAttribute('alt'),registro.alt,ruta + ': alt distinto del registro');
  }
}
