export const agentes = [
  ['Polvo químico seco (PQS)', 'La clasificación depende de la formulación. Un equipo marcado ABC contempla sólidos combustibles, líquidos inflamables y equipo eléctrico energizado.'],
  ['Dióxido de carbono (CO₂)', 'Se usa en equipos clasificados para fuegos B y C. Comprueba las clases indicadas en la etiqueta.'],
  ['Clase K', 'Corresponde a incendios de aceites y grasas de cocina. Busca la identificación K en el extintor.'],
  ['Agentes limpios', 'La aplicación depende del agente y del modelo. Revisa las clases de fuego indicadas en la etiqueta.'],
]

export const consulta = {
  preparar: "Preparar cotización",
  datos: ["Tipo de inmueble", "Equipo o servicio requerido", "Cantidad aproximada"],
  sinFoto: "Fotografía del equipo pendiente.",
  titulo: "Datos para preparar tu consulta",
  resumen: "Tipo de inmueble, equipo y cantidades.",
  guia: "Guía de cotización",
};

export const etiquetasCortas: Record<string,string> = {
  '/servicios/recarga-y-mantenimiento-de-extintores': 'Recarga de extintores',
  '/servicios/programa-interno-proteccion-civil': 'Programa Interno de PC',
  '/servicios/documentacion-para-licitaciones': 'Documentación para licitaciones',
  '/servicios/instalacion-de-sistemas': 'Instalación de sistemas',
  '/servicios/capacitacion-de-brigadas': 'Capacitación de brigadas',
  '/normativa-cdmx/establecimientos-mercantiles-cdmx': 'Establecimientos mercantiles',
};

export const girosPliegue: Record<string,string> = {
  'restaurantes-y-cocinas':'cocinas', 'oficinas-y-corporativos':'oficinas', 'condominios-y-edificios':'edificios',
  'industria-y-bodegas':'industria', 'escuelas-y-guarderias':'escuelas',
};
export const temasPreparacion: Record<string,string> = {
  'recarga-y-mantenimiento-de-extintores': 'recarga', 'instalacion-de-sistemas': 'instalación',
  'capacitacion-de-brigadas': 'brigadas', 'capacitacion-nfpa': 'el curso NFPA',
  'prueba-hidrostatica': 'la prueba', 'asesoria-tecnica': 'asesoría', 'documentacion-para-licitaciones': 'la licitación',
  'mantenimiento-scba': 'SCBA', 'post-venta': 'post-venta', 'programa-interno-proteccion-civil': 'el programa',
};
