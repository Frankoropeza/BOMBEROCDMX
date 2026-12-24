import { z } from 'astro/zod';
import datos from '../config/pliegue.json';
import { consulta, etiquetasCortas, girosPliegue, temasPreparacion } from '../config/interiores';
import { NAV } from '../config/site';
import { FAMILIAS_PORTADA } from '../config/familias-portada';
import { bloquesEditoriales } from './relaciones';
import { porRuta, type Entrada } from './rutas';

const accion = z.tuple([z.string(),z.string().regex(/^(?:\/|#)/)]);
export const error404 = z.object({titulo:z.string(),desc:z.string(),cta1:accion,cta2:accion}).strict().parse(datos['/404']);
const copy = z.object({entradilla:z.string(),descRight:z.array(z.string()).length(2),cta1:accion,cta2:accion}).strict();
const indices = z.record(z.string(),copy).parse(Object.fromEntries(Object.entries(datos).filter(([ruta]) => ruta !== '/404')));
const nombres = new Map(NAV.flatMap(n => n.children.map(c => [c.href,c.text] as const)));
function corto(ruta: string) {
  return etiquetasCortas[ruta] ?? nombres.get(ruta) ?? porRuta.get(ruta)?.consulta ?? ruta;
}
export function pliegue(e: Entrada, servicioFicha?: string) {
  const fijo = indices[e.ruta];
  if (fijo) return fijo;
  const cotizar = [consulta.preparar, '/cotizar'];
  const raiz = '/' + e.ruta.split('/')[1];
  let cta1 = cotizar, cta2 = cotizar;
  if (servicioFicha) cta2 = [corto(servicioFicha), servicioFicha];
  else if (raiz === '/guias' || raiz === '/normativa-cdmx') {
    const servicio = bloquesEditoriales(e.ruta).find(b => b.titulo === 'Servicios relacionados')?.enlaces[0];
    if (!servicio) throw new Error('Falta el servicio de cierre de ' + e.ruta);
    cta1 = [corto(servicio.ruta),servicio.ruta];
  } else if (raiz === '/servicios') cta2 = ['Qué preparar para ' + temasPreparacion[e.ruta.split('/')[2]],'#preparar'];
  else if (raiz === '/soluciones') cta2 = ['Equipo recomendado para ' + girosPliegue[e.ruta.split('/')[2]],'#equipo'];
  else {
    const nombre = FAMILIAS_PORTADA.find(f => f.href === raiz)?.title.replace(/ en CDMX$/, '');
    cta1 = ['Fichas técnicas de ' + (e.ruta === raiz ? nombre : e.preview?.modulos[0].replace(/ en CDMX$/, '')), '#fichas'];
  }
  return {entradilla:e.contenido, descRight:e.preview?.heroDerecho ?? [], cta1, cta2};
}
