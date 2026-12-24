import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { revisar } from '../check-calidad.mjs';

test('calidad rechaza un ciclo huérfano, color literal y archivo demasiado largo', t => {
  const root = mkdtempSync(join(tmpdir(), 'calidad-bcdmx-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of ['src/pages', 'src/components', 'src/styles', 'scripts', 'public'])
    mkdirSync(join(root, dir), { recursive: true });
  const guardar = (file, text) => writeFileSync(join(root, file), text);
  guardar('src/pages/index.astro', "---\nimport A from '../components/A.astro'\n---\n<A/>");
  guardar('src/components/A.astro', '<main/>');
  assert.deepEqual(revisar(root), []);
  for (const [nombre, otro] of [['B','C'],['C','B']]) guardar('src/components/' + nombre + '.astro',
    "---\nimport Otro from './" + otro + ".astro'\n---\n<Otro/>");
  guardar('scripts/largo.mjs', '// línea\n'.repeat(301));
  guardar('src/styles/error.css', 'a { border: 1px solid red }');
  assert.deepEqual(revisar(root).sort(), [
    'scripts/largo.mjs: 301 líneas', 'src/components/B.astro: componente sin uso',
    'src/components/C.astro: componente sin uso', 'src/styles/error.css: color fuera de tokens en border: 1px solid red',
  ]);
});

test('los índices del manifiesto incluyen cada registro de las colecciones', async () => {
  for (const [carpeta, registros] of [
    ['editorial', (await import('../../src/config/mapa-keywords.ts')).default],
    ['fichas', (await import('../../src/config/fichas.ts')).default],
  ]) {
    const archivos = readdirSync('src/config/' + carpeta, { recursive: true }).filter(p => p.endsWith('.json'));
    const entradas = registros.map(p => (p.ruta.slice(1) || 'portada') + '.json');
    assert.deepEqual(entradas.sort(), archivos.sort());
  }
});
