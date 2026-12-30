import assert from 'node:assert/strict';
import test from 'node:test';
import { cargarPaginas } from './lib.mjs';

const paginas = cargarPaginas();
const pagina = ruta => paginas.find(p => p.ruta === ruta).raiz;

test('la hoja de requerimiento funciona como lista local imprimible', () => {
  const raiz = pagina('/cotizar');
  const hoja = raiz.querySelector('[data-hoja]');
  assert.deepEqual(hoja.querySelectorAll('fieldset').map(g => g.querySelectorAll('input[type=checkbox]').length), [6, 10, 5]);
  for (const casilla of hoja.querySelectorAll('input[type=checkbox]')) {
    assert.ok(!casilla.closest('[hidden], [inert], [disabled]'), 'Cada partida debe poder marcarse sin JavaScript');
    assert.ok(!casilla.hasAttribute('form') && !casilla.hasAttribute('name'), 'La selección se mantiene local');
  }
  assert.equal(raiz.querySelector('form, textarea, select, input:not([type=checkbox])'), null);
  assert.ok(hoja.querySelector('[data-acciones][hidden] [data-imprimir]'));
  assert.ok(hoja.querySelector('[data-acciones][hidden] [data-copiar]'));
  assert.equal(pagina('/contacto').querySelectorAll('.cabecera-interior a[href="/cotizar"]').length, 1);
  assert.equal(pagina('/servicios').querySelector('main a[href="/servicios"]'), null);
});

test('el salto de teclado y las tablas editoriales tienen destinos accesibles', () => {
  for (const {ruta, raiz} of paginas.filter(p => !p.ruta.startsWith('/referencia/'))) {
    assert.ok(raiz.querySelector('body > a.skip-link[href="#contenido"]'), ruta);
    assert.ok(raiz.querySelector('main#contenido[tabindex="-1"]'), ruta);
    if (ruta.startsWith('/guias/')) for (const tabla of raiz.querySelectorAll('.prosa table')) {
      assert.ok(tabla.parentNode.matches('.tabla-desplazable[role=region][tabindex="0"][aria-label]'), ruta);
    }
    const boton = raiz.querySelector('.cabecera-interior .btn.secundario');
    if (boton) assert.ok(boton.text.trim().length <= 34, ruta);
  }
});
