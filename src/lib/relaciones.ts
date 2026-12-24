import { articulos } from './articulos';
import { fichas, porRuta } from './rutas';
import normas from '../config/normas-catalogo.json';
import pasajes from '../config/pasajes-normativos.json';

const base = '/normativa-cdmx/';
const documentos = new Map([
  [normas['NOM-002-STPS-2010'].url, base + 'nom-002-stps'],
  [normas['NOM-003-SEGOB-2011'].url, base + 'nom-003-segob'],
  [normas['NOM-154-SCFI-2005'].url, base + 'nom-154-scfi'],
  [pasajes.fuentes.G.url, base + 'ley-proteccion-civil-cdmx'],
  [pasajes.fuentes.L.url, base + 'establecimientos-mercantiles-cdmx'],
]);
const institucional: Record<string, string[]> = {
  '/normativa-cdmx': ['/guias'], '/cotizar': ['/preguntas-frecuentes','/contacto'],
  '/servicios': ['/preguntas-frecuentes'], '/nosotros': ['/contacto','/cobertura-cdmx','/preguntas-frecuentes'],
  '/cobertura-cdmx': ['/nosotros'], '/contacto': ['/nosotros','/cobertura-cdmx'],
};

function normasDe(g: typeof articulos[number]) {
  return g.fuentes.flatMap(f => documentos.get(f.url) ?? []);
}

export function bloquesEditoriales(ruta: string) {
  const guia = articulos.find(g => g.ruta === ruta);
  const ficha = fichas.find(f => f.ruta === ruta);
  const guias = articulos.filter(g => g.relacionados.some(([r]) => r === ruta) || normasDe(g).includes(ruta));
  const servicioNorma = ruta.startsWith(base) && (porRuta.get(ruta)?.preview?.enlaces.find(([r]) => r.startsWith('/servicios/'))?.[0] ?? guias[0]?.relatedServices[0]);
  const hermanas = ficha ? fichas.filter(f => f.familiaPadre === ficha.familiaPadre && f.ruta !== ruta) : [];
  const equipos = fichas.filter(f => f.servicio === ruta || f.solucion === ruta || (f.ruta.split('/').slice(0,2).join('/') === ruta && f.familiaPadre !== ruta));
  const grupos: [string, string[]][] = [
    ['Fichas de la misma familia', hermanas.map(f => f.ruta)],
    ['Equipo relacionado', equipos.map(f => f.ruta)],
    ['Guías de decisión relacionadas', guias.map(g => g.ruta)],
    ['Normativa citada', guia ? normasDe(guia) : []],
    ['Información relacionada', guia ? ['/guias'] : institucional[ruta] ?? []],
    ['Servicios relacionados', guia?.relatedServices ?? (servicioNorma ? [servicioNorma] : [])],
  ];
  return grupos.map(([titulo, rutas]) => ({
    titulo, enlaces: [...new Set(rutas)].filter(r => r !== ruta && porRuta.has(r)).slice(0, 8).map(r => ({
      ruta: r, texto: fichas.find(f => f.ruta === r)?.tipo ?? porRuta.get(r)?.consulta,
    })),
  })).filter(b => b.enlaces.length);
}
