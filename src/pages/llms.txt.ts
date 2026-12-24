import { SITE } from '../config/site';
import { FAMILIAS_PORTADA } from '../config/familias-portada';
import { paginas, porRuta } from '../lib/rutas';

export function GET() {
  const familias = new Set<string>(FAMILIAS_PORTADA.map(f => f.href));
  const secciones = [
    ['Catálogo', paginas.filter(p => familias.has(p.ruta))] as const,
    ...Object.entries({ Servicios: '/servicios/', Normativa: '/normativa-cdmx/', Guías: '/guias/', Soluciones: '/soluciones/' })
      .map(([nombre, raiz]) => [nombre, paginas.filter(p => p.ruta.startsWith(raiz))] as const),
  ] as const;
  const lineas = ['# ' + SITE.nombreSocial, '', '> ' + porRuta.get('/')?.descripcion, '',
    'Idioma: español de México. Ámbito: ' + SITE.ciudad + '.', 'El portal no publica teléfono, precios ni domicilio.'];
  for (const [titulo, registros] of secciones) {
    lineas.push('', '## ' + titulo);
    for (const p of registros) lineas.push(`- [${p.consulta}](${new URL(p.ruta, SITE.url)}): ${p.descripcion}`);
  }
  return new Response(lineas.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
