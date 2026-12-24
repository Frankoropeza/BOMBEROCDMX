import { FAMILIAS_PORTADA } from './catalogo'
import { SERVICIOS_PORTADA } from './servicios-portada'
export const gruposRequerimiento = [
  {nombre:'Familias de equipo', partidas:FAMILIAS_PORTADA.map(f => f.title)},
  {nombre:'Servicios técnicos', partidas:SERVICIOS_PORTADA.map(s => s.title)},
  {nombre:'Documentos del inmueble', partidas:['Planos o croquis de distribución','Inventario actual de seguridad','Etiquetas disponibles','Fichas técnicas','Instrucciones del fabricante']},
]
