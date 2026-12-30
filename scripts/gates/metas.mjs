import { cargarPaginas, crearResultado, esNoindex, reportar } from './lib.mjs';
import { SITE } from '../../src/config/site.ts';
import { publicables } from '../../src/lib/rutas.ts';
import {tripletaValida} from './tripleta.mjs';
import TITULOS from '../../src/config/titulos.json' with { type: 'json' };
const ORIGEN = SITE.url;
/** Valida metadatos, encabezados y canónicas del sitio. */
export default function ejecutar({ dir } = {}) {
  const resultado = crearResultado('metas');
  const titulos = new Map();
  const descripciones = new Map();
  for (const pagina of cargarPaginas(dir)) {
    const { raiz, ruta } = pagina;
    const html = raiz.querySelector('html');
    const h1 = raiz.querySelectorAll('h1');
    if (html?.getAttribute('lang') !== 'es-MX')
      reportar(resultado, 'errores', ruta, 'html debe tener lang="es-MX"');
    if (h1.length !== 1)
      reportar(resultado, 'errores', ruta, `debe haber exactamente un h1; hay ${h1.length}`);
    else if (!h1[0].text.trim()) reportar(resultado, 'errores', ruta, 'h1 está vacío');
    for (const encabezado of raiz.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
      if (!encabezado.text.trim())
        reportar(resultado, 'errores', ruta, `${encabezado.tagName.toLowerCase()} está vacío`);
      if (encabezado.closest('nav,footer'))
        reportar(
          resultado,
          'errores',
          ruta,
          `${encabezado.tagName.toLowerCase()} está dentro de nav o footer`,
        );
    }
    if (ruta === "/404" || esNoindex(pagina)) continue;
    const title = raiz.querySelectorAll('head > title');
    const description = raiz.querySelectorAll('meta[name="description" i]');
    const canonical = raiz.querySelectorAll('link[rel~="canonical" i]');
    const textoTitulo = title[0]?.text.trim() ?? '';
    const textoDescripcion = description[0]?.getAttribute('content')?.trim() ?? '';
    if (!tripletaValida(textoTitulo,textoDescripcion,publicables().find(e=>e.ruta===ruta),TITULOS[ruta]))
      reportar(resultado, 'errores', ruta, 'Tripleta editorial o cobertura de descripción incorrecta');
    if (title.length !== 1)
      reportar(resultado, 'errores', ruta, `debe haber exactamente un title; hay ${title.length}`);
    else if (!textoTitulo) reportar(resultado, 'errores', ruta, 'title está vacío');
    else if (textoTitulo.length > 60)
      reportar(resultado, 'errores', ruta, 'title excede 60 caracteres');
    if (description.length !== 1)
      reportar(
        resultado,
        'errores',
        ruta,
        `debe haber exactamente una meta description; hay ${description.length}`,
      );
    else if (textoDescripcion.length < 110 || textoDescripcion.length > 155)
      reportar(
        resultado,
        'errores',
        ruta,
        'meta description debe tener entre 110 y 155 caracteres',
      );
    if (canonical.length !== 1)
      reportar(
        resultado,
        'errores',
        ruta,
        `debe haber exactamente una canonical; hay ${canonical.length}`,
      );
    else if (canonical[0].getAttribute('href') !== `${ORIGEN}${ruta}`)
      reportar(resultado, 'errores', ruta, `canonical debe ser ${ORIGEN}${ruta}`);
    for (const [valor, vistos, etiqueta] of [
      [textoTitulo, titulos, 'title'],
      [textoDescripcion, descripciones, 'description'],
    ]) {
      if (!valor) continue;
      if (vistos.has(valor))
        reportar(resultado, 'errores', ruta, `${etiqueta} duplicado con ${vistos.get(valor)}`);
      else vistos.set(valor, ruta);
    }
  }
  return resultado;
}
