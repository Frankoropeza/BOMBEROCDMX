import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'node-html-parser';
import { cargarPaginas } from './lib.mjs';
import { fichas, porRuta } from '../../src/lib/rutas.ts';

export function validarPagina(grafo, fecha, tipos, ruta) {
  const nodos = grafo['@graph'];
  assert.ok(Array.isArray(nodos), ruta + ': falta @graph');
  const ids = new Set(nodos.map(n => n['@id']));
  function revisar(v) {
    if (!v || typeof v !== 'object') return;
    if (Object.keys(v).length === 1 && '@id' in v) assert.ok(ids.has(v['@id']), ruta + ': @id sin destino ' + v['@id']);
    Object.values(v).forEach(revisar);
  }
  revisar(nodos);
  const web = nodos.find(n => n['@id']?.endsWith('#webpage'));
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(fecha) && web?.dateModified === fecha, ruta + ': lastmod distinto de dateModified');
  assert.ok(web.primaryImageOfPage, ruta + ': falta imagen principal');
  for (const tipo of tipos) {
    const nodo = nodos.find(n => n['@type'] === tipo);
    assert.ok(nodo, ruta + ': falta ' + tipo);
    if (tipo === 'TechArticle') {
      assert.ok(nodo.image && nodo.headline, ruta + ': artículo incompleto');
      if (ruta.startsWith('/guias/')) {
        assert.ok(['datePublished','dateModified','dateCreated'].every(campo => !(campo in nodo)), ruta + ': fecha editorial publicada');
      } else {
        assert.ok(nodo.dateModified === fecha && nodo.datePublished, ruta + ': fechas del documento normativo');
      }
    }
    if (tipo === 'Service') assert.ok(nodo.description === web.description && nodo.url === web.url, ruta + ': servicio incompleto');
  }
}
export function validarEntrantes(ruta, origenes) {
  const minimo = ['/contacto','/preguntas-frecuentes'].includes(ruta) ? 2 : 3;
  assert.ok(ruta === '/' || origenes.size >= minimo, ruta + ': enlaces contextuales desde ' + origenes.size + ' páginas');
}
export function comprobar() {
  const urls = parse(readFileSync('dist/sitemap.xml','utf8')).querySelectorAll('url');
  const fechas = new Map(urls.map(u => [new URL(u.querySelector('loc').text).pathname, u.querySelector('lastmod')?.text]));
  const origenes = new Map([...fechas.keys()].map(r => [r,new Set()]));
  for (const {ruta,raiz} of cargarPaginas().filter(p => fechas.has(p.ruta))) {
    for (const a of raiz.querySelectorAll('main a[href]')) {
      if (a.closest('nav') || a.closest('aside')) continue;
      const r = a.getAttribute('href').split('#')[0];
      if (r !== ruta) origenes.get(r)?.add(ruta);
    }
    const tipos = [];
    if (fichas.some(f => f.ruta === ruta)) tipos.push('Product');
    if (ruta.startsWith('/servicios/')) tipos.push('Service');
    if (/^\/(?:guias|normativa-cdmx)\//.test(ruta)) tipos.push('TechArticle');
    if (porRuta.get(ruta)?.preview?.familia || ruta === '/extintores' || fichas.some(f => f.familiaPadre === ruta)) tipos.push('CollectionPage','ItemList');
    const scripts = raiz.querySelectorAll('script[type="application/ld+json"]');
    assert.equal(scripts.length,1,ruta);
    validarPagina(JSON.parse(scripts[0].innerHTML),fechas.get(ruta),tipos,ruta);
  }
  for (const [ruta, fuentes] of origenes) validarEntrantes(ruta,fuentes);
}
