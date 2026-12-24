import assert from 'node:assert/strict';
import test from 'node:test';
import { comprobar, validarPagina, validarEntrantes } from './seo-editorial.mjs';
test('el HTML publicado cumple fechas, tipos y enlaces contextuales', comprobar);
test('el contrato rechaza fechas divergentes, tipos ausentes, referencias sin destino y orígenes repetidos', () => {
  const fecha = '2026-12-23';
  const web = { '@type': 'WebPage', '@id':'/prueba#webpage', dateModified:fecha, primaryImageOfPage:'/imagen.jpg' };
  const grafo = { '@graph':[web] };
  assert.throws(() => validarPagina(grafo,'2026-12-22',[],'/prueba'),/lastmod/);
  assert.throws(() => validarPagina(grafo,fecha,['Product'],'/prueba'),/falta Product/);
  assert.throws(() => validarPagina({'@graph':[{...web,about:{'@id':'#ausente'}}]},fecha,[],'/prueba'),/@id sin destino/);
  assert.throws(() => validarEntrantes('/prueba',new Set(['/a','/a','/b'])),/contextuales/);
});
