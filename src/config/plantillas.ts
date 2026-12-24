import { FAMILIAS_PORTADA } from './familias-portada.ts';

const indices: Record<string, string> = {
  '/catalogo': 'Catálogo', '/servicios': 'Servicios técnicos', '/soluciones': 'Soluciones por inmueble',
  '/guias': 'Guías de decisión', '/normativa-cdmx': 'Normativa', '/cotizar': 'Hoja de requerimiento',
  '/contacto': 'Contacto', '/nosotros': 'Sobre el portal', '/preguntas-frecuentes': 'Preguntas frecuentes',
  '/cobertura-cdmx': 'Cobertura',
};
export function kicker(ruta: string, esFicha: boolean) {
  const [, seccion, hijo] = ruta.split('/');
  const familia = FAMILIAS_PORTADA.find(f => f.href === '/' + seccion);
  const tipos: Record<string, string> = {
    servicios: 'Servicio', soluciones: 'Soluciones por giro', guias: 'Guía de decisión', 'normativa-cdmx': 'Guía normativa',
  };
  const etiqueta = indices[ruta] ?? (esFicha ? 'Ficha técnica' : familia
    ? (hijo ? familia.title.replace(/ en CDMX$/, '') : 'Familia de equipo') : tipos[seccion]);
  if (!etiqueta) throw new Error('Falta el antetítulo para ' + ruta);
  return etiqueta + ' · CDMX';
}
