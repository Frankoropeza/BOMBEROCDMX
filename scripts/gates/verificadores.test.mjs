import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';

// Un sitio roto en un directorio independiente. Cada comando debe nombrar el defecto.
test('los verificadores rechazan entradas inválidas', async t => {
  const cwd = mkdtempSync(join(tmpdir(), 'bcdmx-gates-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const ruta of ['scripts', 'src', 'astro.config.mjs', 'package.json'])
    cpSync(ruta, join(cwd, ruta), { recursive: true, filter: p => !p.startsWith('src/assets') });
  symlinkSync(resolve('node_modules'), join(cwd, 'node_modules'), 'dir');
  function escribir(ruta, texto) {
    mkdirSync(dirname(join(cwd, ruta)), { recursive: true });
    writeFileSync(join(cwd, ruta), texto);
  }
  const pagina = '<html lang="es"><head><meta charset="utf-8"></head><body><main><article><p>Este párrafo se repite entre las dos rutas de prueba.</p></article>' +
    '<a href="/destino-ausente">Ver más</a><img src="/sin-imagen" loading="eager"><slot></slot></main></body></html>';
  escribir('dist/index.html', pagina);
  escribir('dist/guias/duplicada.html', pagina);
  escribir('dist/sitemap.xml', '<urlset></urlset>');
  escribir('dist/_redirects', '/* /destino 301\n/anterior /nuevo 301\n');
  escribir('src/config/prueba.ts', '// [pendiente de prueba]');
  escribir('src/styles/contraste.css', '.prueba { width: clamp(1rem, 5vw, 4rem) }');
  escribir('src/components/SectionMenu.astro', '<nav class="secbtn"></nav>');
  escribir('src/guia/manual/prueba.ts', '// Los 98 artículos publicados');
  escribir('src/pages/desarrollo-web/index.astro', '<main/>');
  escribir('src/guia/desarrollo/index.ts', 'export const DOCS = [], ESTANDARES = {}, NIVELES = {}, PRIORIDADES = {};');
  const tokens = readFileSync('src/styles/tokens.css', 'utf8');
  escribir('src/styles/tokens.css', tokens.replace(/--c-ink:\s*#[a-f0-9]+/i, '--c-ink: #FFFFFF'));
  escribir('src/styles/typography.css', '.prosa { display: block }');
  const casos = [
    ['check-demo', /marcador pendiente/], ['prebuild', /marcador pendiente/],
    ['escala-fluida', /vw/], ['check-contrast', /--c-ink .* sobre --c-bg/],
    ['check-url-shape', /sitemap no contiene URLs/], ['check-a11y', /: h1/],
    ['conformance', /hoja global debe cargar primero/i],
    ['check-regresiones', /dis10-minimo/], ['check-dist-content', /slot sin procesar/],
    ['check-links', /destino-ausente/], ['check-seo', /seo-title/],
    ['check-anclas', /ver más/i], ['check-faq', /sin módulo de preguntas/],
    ['check-articulos', /typography\.css/], ['check-duplicacion', /Párrafo repetido/, ['--strict']],
    ['check-codigo', /eager sin fetchpriority/], ['check-cifras', /98/],
    ['check-seo-titulos', /un solo title/], ['check-estandares', /catálogo vacío/],
    ['gates/comprobar', /Cantidad de URLs del sitemap/], ['check-redirects', /estática después/],
    ['build-id', /SHA de build inválido/],
  ];
  for (const [nombre, motivo, args = []] of casos) await t.test(nombre, () => {
    const env = { ...process.env, BOMBEROCDMX_PRODUCCION: '1', CF_PAGES_COMMIT_SHA: 'invalido' };
    const r = spawnSync(process.execPath, ['scripts/' + nombre + '.mjs', ...args], {
      cwd, env, encoding: 'utf8', timeout: 30_000,
    });
    assert.ifError(r.error);
    assert.equal(r.status, 1, nombre + ': ' + r.stdout + r.stderr);
    assert.match(r.stdout + r.stderr, motivo);
  });
  await t.test('astro check detecta un tipo incorrecto', () => {
    escribir('tsconfig.json', JSON.stringify({ extends: "astro/tsconfigs/strict", include: ["fixture"] }));
    escribir('astro.config.mjs', 'export default {srcDir: "./fixture"}');
    escribir('fixture/tipos.ts', 'export const cantidad: number = "texto";');
    const r = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'check'], { cwd, encoding: 'utf8', timeout: 30_000 });
    assert.ifError(r.error);
    assert.equal(r.status, 1);
    assert.match(r.stdout + r.stderr, /2322/);
  });
  await t.test('compilar propaga el error de una página inválida', () => {
    escribir('astro.config.mjs', 'export default {srcDir: "./fixture"}');
    escribir('fixture/pages/index.astro', '---\nthrow new Error("Página inválida del contrato")\n---\n<main/>');
    const r = spawnSync(process.execPath, ['scripts/compilar.mjs'], { cwd, encoding: 'utf8', timeout: 30_000 });
    assert.ifError(r.error);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Página inválida del contrato/);
  });
});
