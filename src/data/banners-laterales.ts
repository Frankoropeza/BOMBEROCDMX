// Banners de la barra lateral. Cada uno lleva a una página propia del sitio;
// el titular y el apoyo salen de lo que esa página ya dice.
export interface BannerLateral {
  id: string;
  titular: string;
  apoyo: string;
  /** Palabra clave de la página de destino. */
  ancla: string;
  href: string;
  alt: string;
  /** Se comparan con la dirección de la página: primero el producto, después la ocasión. */
  producto?: RegExp;
  ocasion?: RegExp;
}

export const BANNERS: BannerLateral[] = [
  { id: 'extintores', titular: 'El agente que tu área necesita', apoyo: 'Compara PQS, CO₂, clase K y agentes limpios.', ancla: 'Extintores en CDMX', href: '/extintores', alt: 'Dos extintores rojos montados en el muro de una oficina', producto: /(?:^|-)(?:extintor|extintores|pqs|co2|agente|agentes|clase-k)(?=-|$)/, ocasion: /(?:^|-)(?:oficinas|restaurantes)(?=-|$)/ },
  { id: 'recarga', titular: 'Qué revisar al recibirlo', apoyo: 'Qué pedir al prestador y cómo leer el dictamen.', ancla: 'Recarga de extintores en CDMX', href: '/servicios/recarga-y-mantenimiento-de-extintores', alt: 'Técnico revisa la válvula de un extintor rojo en un taller', producto: /(?:^|-)(?:recarga|mantenimiento|etiqueta|collarin|nom-154|post-venta)(?=-|$)/ },
  { id: 'hidrostatica', titular: '¿Tu cilindro tiene fecha?', apoyo: 'Conoce la prueba y qué reporte pedir.', ancla: 'Prueba hidrostática de extintores', href: '/servicios/prueba-hidrostatica', alt: 'Extintor dentro de una jaula de prueba frente a un técnico', producto: /(?:^|-)(?:hidrostatica|cilindro|cilindros)(?=-|$)/ },
  { id: 'deteccion', titular: 'Un aviso que todos perciban', apoyo: 'Detectores, panel y dispositivos de alarma.', ancla: 'Detección y alarma en CDMX', href: '/deteccion-y-alarma', alt: 'Estación manual y sirena roja en el pasillo de una oficina', producto: /(?:^|-)(?:deteccion|alarma|alarmas|detector|detectores|panel|sirena|instalacion)(?=-|$)/, ocasion: /(?:^|-)(?:corporativos|escuelas)(?=-|$)/ },
  { id: 'hidrantes', titular: 'Conexiones que sí coinciden', apoyo: 'Hidrantes, mangueras, boquillas y gabinetes.', ancla: 'Hidrantes y mangueras en CDMX', href: '/hidrantes-y-mangueras', alt: 'Manguera enrollada con boquilla y válvula de latón sobre una mesa', producto: /(?:^|-)(?:hidrante|hidrantes|manguera|mangueras|siamesa|siamesas|gabinete|gabinetes|piton|pitones)(?=-|$)/, ocasion: /(?:^|-)(?:industria|bodegas)(?=-|$)/ },
  { id: 'senalizacion', titular: 'La salida, siempre a la vista', apoyo: 'Especifica pictograma, material y lugar.', ancla: 'Señalización de protección civil', href: '/senalizacion-proteccion-civil', alt: 'Señal verde de ruta de evacuación junto a una puerta de emergencia', producto: /(?:^|-)(?:senal|senales|senalizacion|evacuacion|rutas|lampara|lamparas|nom-003)(?=-|$)/, ocasion: /(?:^|-)(?:condominios|edificios)(?=-|$)/ },
  { id: 'bomberos', titular: 'Equipa a cada bombero', apoyo: 'Trajes, cascos y respiración autónoma.', ancla: 'Equipo para bomberos en CDMX', href: '/equipo-para-bomberos', alt: 'Bombero con casco rojo y traje revisa sus guantes en una estación', producto: /(?:^|-)(?:bombero|bomberos|traje|trajes|casco|cascos|epp|nfpa)(?=-|$)/, ocasion: /(?:^|-)(?:licitaciones|licitacion)(?=-|$)/ },
  { id: 'scba', titular: '¿En qué estado está tu equipo?', apoyo: 'Reúne marca, modelo e historial antes de enviarlo.', ancla: 'Mantenimiento de equipos SCBA', href: '/servicios/mantenimiento-scba', alt: 'Técnico revisa un equipo de respiración autónoma en el taller', producto: /(?:^|-)(?:scba|respiracion|autonoma|autonomos)(?=-|$)/ },
  { id: 'brigadas', titular: 'Brigada lista para responder', apoyo: 'Chalecos, botiquines y camillas.', ancla: 'Equipo para brigadas en CDMX', href: '/brigadas-y-primeros-auxilios', alt: 'Dos brigadistas con chaleco rojo revisan un botiquín', producto: /(?:^|-)(?:botiquin|botiquines|camilla|camillas|chaleco|auxilios)(?=-|$)/ },
  { id: 'capacitacion', titular: 'Define turnos y funciones', apoyo: 'Prepara la sesión y pide el temario.', ancla: 'Capacitación de brigadas en CDMX', href: '/servicios/capacitacion-de-brigadas', alt: 'Instructor muestra un extintor a tres brigadistas al aire libre', producto: /(?:^|-)(?:capacitacion|brigada|brigadas|simulacro|nom-002)(?=-|$)/ },
  { id: 'programa', titular: 'Ordena tu inmueble primero', apoyo: 'Reúne planos, usos y funciones de las brigadas.', ancla: 'Programa interno de protección civil', href: '/servicios/programa-interno-proteccion-civil', alt: 'Dos personas con tabla recorren el pasillo de un edificio', producto: /(?:^|-)(?:programa|pipc|interno|inspeccion|obligado|ley)(?=-|$)/, ocasion: /(?:^|-)(?:proteccion-civil|normativa|establecimientos)(?=-|$)/ },
  { id: 'cotizar', titular: 'Tu lista, área por área', apoyo: 'Marca lo que aplica y copia o imprime la hoja.', ancla: 'Hoja para cotizar equipo', href: '/cotizar', alt: 'Planos de un inmueble y libreta sobre una mesa con un extintor al fondo', producto: /(?:^|-)(?:cotizar|catalogo|cuantos|guias|asesoria|documentacion)(?=-|$)/ },
];

const limpia = (ruta: string) => ruta.replace(/#.*$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/';

/** Primero por producto y después por ocasión; si ninguno coincide, reparte según la dirección. Nunca enlaza a la página actual. */
export function elegirBanner(ruta: string, excluir: string[] = []): BannerLateral | undefined {
  const actual = limpia(ruta);
  const fuera = new Set([actual, ...excluir.map(limpia)]);
  const libres = BANNERS.filter((b) => !fuera.has(limpia(b.href)));
  const slug = actual.split('/').pop() ?? '';
  const suma = [...actual].reduce((t, c) => t + c.charCodeAt(0), 0);
  // Entre varios productos gana el que se nombra antes en la dirección.
  const nombrado = libres
    .map((b) => ({ b, en: b.producto ? slug.search(b.producto) : -1 }))
    .filter((x) => x.en >= 0)
    .sort((x, y) => x.en - y.en)[0]?.b;
  return nombrado ?? libres.find((b) => b.ocasion?.test(slug)) ?? libres[suma % libres.length];
}
