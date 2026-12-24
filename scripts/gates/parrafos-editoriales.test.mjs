import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'node-html-parser';
import citas from '../../src/config/pasajes-normativos.json' with { type: 'json' };

test('79 párrafos literales bajo su H2, 60 con referencias del DOF en 22 rutas', () => {
  const directorio = 'src/config/editorial/';
  let rutas = 0, total = 0, citados = 0;
  for (const archivo of readdirSync(directorio, { recursive: true }).filter(f => f.endsWith('.json'))) {
    const { ruta, parrafos } = JSON.parse(readFileSync(directorio + archivo, 'utf8'));
    if (!parrafos) continue;
    rutas++;
    const doc = parse(readFileSync('dist' + ruta + '.html', 'utf8'));
    const elementos = doc.querySelectorAll('h2,p');
    for (const { h2, texto, fuentes } of parrafos) {
      const indice = elementos.findIndex(e => e.tagName === 'H2' && e.text === h2);
      assert.ok(indice >= 0, ruta + ' · ' + h2);
      const cuerpo = elementos.slice(indice + 1);
      const fin = cuerpo.findIndex(e => e.tagName === 'H2');
      const coincidencias = cuerpo.slice(0, fin < 0 ? undefined : fin).filter(p => p.text === texto);
      assert.equal(coincidencias.length, 1, ruta + ' · ' + h2);
      const pie = coincidencias[0].nextElementSibling;
      const enlaces = pie?.matches('.referencias-parrafo') ? pie.querySelectorAll('a[data-fuente]') : [];
      assert.deepEqual(enlaces.map(a => a.getAttribute('href')), fuentes.map(f => citas.fuentes[f.fuente].url));
      for (const a of enlaces) {
        assert.equal(new URL(a.getAttribute('href')).hostname, 'dof.gob.mx');
        assert.doesNotMatch(a.getAttribute('rel') ?? '', /nofollow/i);
      }
      total++;
      if (enlaces.length) citados++;
    }
  }
  assert.deepEqual({ rutas, total, citados }, { rutas: 22, total: 79, citados: 60 });
});
