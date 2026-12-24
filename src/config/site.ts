import { colorMarca } from "../lib/color-marca.ts";

export const KEYWORDS = ["Equipo contra incendio en CDMX", "Equipo para bomberos en CDMX", "Servicios contra incendio en CDMX"] as const;
export const SITE = {
  topbarClaim: "Equipo contra incendio y para bomberos en Ciudad de México",
  name: "BOMBERO CDMX",
  nombreSocial: "Bombero CDMX",
  tarjetaPredeterminada: "/marca/c2-final/og-default.png",
  url: "https://bomberocdmx.com",
  conceptoLogo: "c2-final",
  themeColor: colorMarca("--c-ink"),
  ciudad: "Ciudad de México",
} as const;
export const CONTACT = {
  telefono: "",
  whatsapp: "",
  email: "",
  direccion: "",
  horario: "",
  razonSocial: "",
  logo: `/marca/${SITE.conceptoLogo}/isotipo-claro.svg`,
} as const;

export const NAV = [
  {
    text: "Catálogo de equipo",
    href: "/catalogo",
    sub: "6 familias y 30 fichas",
    label: "Catálogo", indice: "Catálogo de equipo contra incendio",
    children: [
      {text: "Extintores en CDMX", href: "/extintores"},
      {text: "Equipo para bomberos en CDMX", href: "/equipo-para-bomberos"},
      {text: "Detección y alarma contra incendio", href: "/deteccion-y-alarma"},
      {text: "Señalización de protección civil", href: "/senalizacion-proteccion-civil"},
      {text: "Hidrantes y mangueras contra incendio", href: "/hidrantes-y-mangueras"},
      {text: "Equipo para brigadas y primeros auxilios", href: "/brigadas-y-primeros-auxilios"},
    ],
  },
  {
    text: "Servicios técnicos",
    href: "/servicios",
    sub: "10 servicios en CDMX",
    label: "Servicios", indice: "Catálogo de servicios contra incendio",
    children: [
      {text: "Recarga y mantenimiento de extintores", href: "/servicios/recarga-y-mantenimiento-de-extintores"},
      {text: "Prueba hidrostática de extintores", href: "/servicios/prueba-hidrostatica"},
      {text: "Instalación de sistemas contra incendio", href: "/servicios/instalacion-de-sistemas"},
      {text: "Capacitación de brigadas contra incendio", href: "/servicios/capacitacion-de-brigadas"},
      {text: "Programa interno de protección civil", href: "/servicios/programa-interno-proteccion-civil"},
      {text: "Asesoría técnica contra incendio", href: "/servicios/asesoria-tecnica"},
      {text: "Mantenimiento de equipos SCBA", href: "/servicios/mantenimiento-scba"},
      {text: "Capacitación con referencia NFPA", href: "/servicios/capacitacion-nfpa"},
      {text: "Documentación para licitaciones", href: "/servicios/documentacion-para-licitaciones"},
      {text: "Servicio post-venta contra incendio", href: "/servicios/post-venta"},
    ],
  },
  {
    text: "Normativa CDMX",
    href: "/normativa-cdmx",
    sub: "NOM-002, NOM-154 y leyes",
    label: "Normativa", indice: "Normativa CDMX",
    children: [
      {text: "NOM-002-STPS-2010", href: "/normativa-cdmx/nom-002-stps"},
      {text: "NOM-154-SCFI-2005", href: "/normativa-cdmx/nom-154-scfi"},
      {text: "NOM-003-SEGOB-2011", href: "/normativa-cdmx/nom-003-segob"},
      {text: "Ley de Protección Civil CDMX", href: "/normativa-cdmx/ley-proteccion-civil-cdmx"},
      {text: "Establecimientos Mercantiles CDMX", href: "/normativa-cdmx/establecimientos-mercantiles-cdmx"},
    ],
  },
  {
    text: "Soluciones por inmueble",
    href: "/soluciones",
    sub: "Oficinas, cocinas y naves",
    label: "Soluciones", indice: "Soluciones por inmueble",
    children: [
      {text: "Oficinas y corporativos", href: "/soluciones/oficinas-y-corporativos"},
      {text: "Restaurantes y cocinas", href: "/soluciones/restaurantes-y-cocinas"},
      {text: "Condominios y edificios", href: "/soluciones/condominios-y-edificios"},
      {text: "Industria y bodegas", href: "/soluciones/industria-y-bodegas"},
      {text: "Escuelas y guarderías", href: "/soluciones/escuelas-y-guarderias"},
    ],
  },
  {text: "Guías de decisión", href: "/guias", sub: "10 guías paso a paso", label: "Guías", indice: "Guías de decisión", children: []},
  {
    text: "Cobertura en CDMX",
    href: "/cobertura-cdmx",
    sub: "16 alcaldías de la capital",
    label: "Cobertura", indice: "Cobertura en CDMX",
    children: [],
  },
];

export const MENU_COTIZAR = {
  text: "Contacto y cotización",
  href: "/cotizar",
  sub: "Lista de datos a preparar",
};

export const HERO_PORTADA = {
  badge: "Ciudad de México · 16 alcaldías",
  title: "Equipo contra incendio y para bomberos",
  accent: "en CDMX",
  subtitle: "Catálogo técnico en seis familias, diez servicios especializados y guías normativas con citas oficiales para inmuebles, comercios, industrias y brigadas en la Ciudad de México.",
  descRight: [
    "En nuestro catálogo distingues desde el inicio el equipamiento para inmuebles —extintores portátiles y móviles, detección y alarma, señalización de protección civil e hidrantes— del equipo de intervención para bomberos y brigadas. Cada ficha técnica separa los criterios de normas oficiales de los datos que corresponde confirmar en la hoja del fabricante.",
    "Atendemos exclusivamente inmuebles y proyectos en las dieciséis alcaldías de la Ciudad de México mediante diez servicios técnicos —desde recarga de extintores y prueba hidrostática hasta mantenimiento SCBA, capacitación y apoyo en programa interno— respaldados por guías normativas con citas verificadas al DOF y a la legislación local para cotizar con claridad.",
  ],
  ctas: [["/catalogo", "Catálogo de equipo contra incendio"], ["/cotizar", "Cotización de equipo y servicios"]],
};

export const RAZONES = [
  {
    text: "Fichas técnicas con columna de fuente",
    href: "/catalogo",
    desc: "Las treinta fichas del catálogo distinguen qué dato proviene de una norma oficial y cuál corresponde confirmar en la ficha técnica del fabricante.",
  },
  {
    text: "Guías normativas con citas al DOF y Gaceta",
    href: "/normativa-cdmx",
    desc: "Cada guía identifica la ley o NOM consultada, el numeral y la página exacta del documento oficial para leer el pasaje en contexto.",
  },
  {
    text: "Alcance exclusivo en la Ciudad de México",
    href: "/cobertura-cdmx",
    desc: "El catálogo, los diez servicios y el marco legal publicado están enfocados exclusivamente en inmuebles y proyectos de las dieciséis alcaldías.",
  },
  {
    text: "Soluciones organizadas por tipo de inmueble",
    href: "/soluciones",
    desc: "Separamos criterios para oficinas, restaurantes, condominios, industria y escuelas según el riesgo y el uso real de cada área.",
  },
  {
    text: "Guías prácticas de decisión técnica",
    href: "/guias",
    desc: "Diez guías paso a paso responden cómo elegir agente extintor, calcular recorridos, revisar etiqueta y collarín o preparar una inspección.",
  },
  {
    text: "Cotización con lista de datos a preparar",
    href: "/cotizar",
    desc: "Antes de solicitar la cotización puedes ordenar alcaldía, uso del edificio, áreas, cantidades y documentos previos para recibir una propuesta comparable.",
  },
];

export const PROCESO = [
  {
    text: "Tipo de inmueble y áreas de riesgo",
    href: "/soluciones",
    desc: "Anota la alcaldía, el uso del edificio, los niveles y distingue zonas como cocinas, tableros eléctricos, pasillos y bodegas.",
  },
  {
    text: "Familias de equipo y fichas técnicas",
    href: "/catalogo",
    desc: "Agrupa las piezas por familia y distingue lo que buscas adquirir de los equipos que ya existen en el inmueble.",
  },
  {
    text: "Servicios técnicos y mantenimiento",
    href: "/servicios",
    desc: "Indica si requieres recarga, prueba hidrostática, instalación sobre planos, mantenimiento SCBA, capacitación o documentación.",
  },
  {
    text: "Lista de preparación para cotizar",
    href: "/cotizar",
    desc: "Reúne croquis, datos de etiqueta, cantidades aproximadas y relación de fichas o manuales que necesitas recibir por escrito.",
  },
];

export const COBERTURA_PORTADA = {
  eyebrow: "Alcance territorial confirmado",
  title: "Las 16 alcaldías de la Ciudad de México",
  tagline: "Atención enfocada en la Ciudad de México: identifica tu alcaldía, el uso del inmueble y las áreas que requieren equipo o servicio.",
  body: [
    "Al preparar tu solicitud anota la alcaldía, el uso del inmueble y las áreas que requieren equipo o servicio. La demarcación también identifica ante qué autoridad local corresponde revisar los trámites de protección civil aplicables.",
  ],
  points: [
    {
      text: "Cobertura en las 16 alcaldías de CDMX",
      href: "/cobertura-cdmx",
      desc: "Álvaro Obregón, Azcapotzalco, Benito Juárez, Coyoacán, Cuajimalpa de Morelos, Cuauhtémoc, Gustavo A. Madero, Iztacalco, Iztapalapa, Magdalena Contreras, Miguel Hidalgo, Milpa Alta, Tláhuac, Tlalpan, Venustiano Carranza y Xochimilco.",
    },
    {
      text: "Identificación del inmueble y su demarcación",
      href: "/normativa-cdmx",
      desc: "La alcaldía y el uso del edificio identifican el inmueble al consultar ante la autoridad las leyes locales y trámites aplicables.",
    },
    {
      text: "Separación de áreas por uso del inmueble",
      href: "/soluciones",
      desc: "Distingue áreas de uso compartido, cocinas, oficinas y zonas de almacenamiento antes de agrupar los equipos del inventario.",
    },
    {
      text: "Preparación de solicitud por alcaldía y área",
      href: "/cotizar",
      desc: "Anota la alcaldía, el uso del inmueble y el equipo o servicio que necesitas para estructurar tu cotización en la capital.",
    },
  ],
  cta: {text: "Cobertura en las 16 alcaldías de CDMX", href: "/cobertura-cdmx"},
  link: {text: "Sobre Bombero CDMX y su alcance", href: "/nosotros"},
  gallery: ["catalogo/oficinas-y-corporativos", "catalogo/industria-y-bodegas", "catalogo/condominios-y-edificios"],
};

export const CONTENIDO_PORTADA = {
  title: KEYWORDS[0] + ":",
  bloques: [
    {
      title: "Equipo para inmuebles frente a equipo para bomberos",
      body: "Para equipar oficinas, comercios o bodegas se priorizan la prevención y la primera respuesta: [extintores portátiles y móviles](/extintores), [sistemas de detección y alarma](/deteccion-y-alarma), [señalización de protección civil](/senalizacion-proteccion-civil) y [hidrantes con mangueras](/hidrantes-y-mangueras). En cambio, el [equipo para bomberos en CDMX](/equipo-para-bomberos) agrupa **trajes estructurales, cascos y equipos SCBA** destinados a intervención especializada de personal entrenado, mientras que las [brigadas internas y primeros auxilios](/brigadas-y-primeros-auxilios) emplean chalecos, botiquines y camillas según la función asignada.",
    },
    {
      title: "Normas oficiales mexicanas y leyes locales en la capital",
      body: "En la Ciudad de México confluyen normas federales y disposiciones locales. La [guía de la NOM-002-STPS-2010](/normativa-cdmx/nom-002-stps) aborda condiciones de prevención, dotación de extintores, rutas de evacuación y brigadas en centros de trabajo; la [NOM-003-SEGOB-2011](/normativa-cdmx/nom-003-segob) regula **colores, formas y tamaños de señales**; y las guías de la [Ley de Protección Civil de la CDMX](/normativa-cdmx/ley-proteccion-civil-cdmx) y de [Establecimientos Mercantiles en CDMX](/normativa-cdmx/establecimientos-mercantiles-cdmx) identifican los artículos locales que corresponde revisar con la autoridad.",
    },
    {
      title: "Documentación a revisar en mantenimiento y prueba hidrostática",
      body: "Al contratar [recarga y mantenimiento de extintores](/servicios/recarga-y-mantenimiento-de-extintores), la [guía de la NOM-154-SCFI-2005](/normativa-cdmx/nom-154-scfi) explica cómo comprobar el **dictamen del prestador, la etiqueta de servicio y el collarín** en cilindros PQS de presión contenida con manómetro. Conforme a la referencia de la NOM-154-SCFI-2005, cuando un cilindro no cuenta con marca clara de la fecha de [prueba hidrostática](/servicios/prueba-hidrostatica) corresponde efectuar la prueba y colocar una placa permanente.",
    },
    {
      title: "Cómo organizar el inventario según el uso del edificio",
      body: "El uso real de cada inmueble define qué comparar primero: en [restaurantes y cocinas comerciales](/soluciones/restaurantes-y-cocinas) se separa la línea de cocción del comedor; en [oficinas y corporativos](/soluciones/oficinas-y-corporativos) se distinguen áreas arrendadas, cuartos de cómputo y circulaciones comunes; y en [industria y bodegas](/soluciones/industria-y-bodegas) se revisan redes hidráulicas y zonas de almacenamiento. Con esa relación por área puedes completar la [guía de cotización en CDMX](/cotizar) y comparar propuestas sobre la misma base.",
    },
  ],
  etiqueta: "Resumen del portal",
  titulo: "Qué puedes verificar antes de solicitar cotización",
  puntos: [
    {
      title: "6 familias y 30 fichas técnicas",
      desc: "Cada especificación declara su fuente normativa o del fabricante.",
    },
    {title: "10 servicios confirmados en CDMX", desc: "Alcance, datos de preparación y documentos a pedir al cierre."},
    {title: "5 guías normativas y 10 de decisión", desc: "Citas con numeral y página del DOF y la Gaceta oficial."},
    {title: "Cobertura enfocada en 16 alcaldías", desc: "Proyectos e inmuebles dentro de la Ciudad de México."},
  ],
  link: {text: "Guía de cotización en CDMX", href: "/cotizar"},
};

export const GUIAS_PORTADA = [
  {
    title: "PQS, CO₂ o agente limpio por área",
    href: "/guias/pqs-co2-o-agente-limpio",
    badge: "Extintores",
    blurb: "Cómo comparar polvo químico seco, dióxido de carbono y agentes limpios según el riesgo y residuo en cada espacio.",
    cta: "Selección de agente extintor",
    foto: "catalogo/guia-pqs-co2-agente-limpio",
  },
  {
    title: "Cuántos extintores necesita un local",
    href: "/guias/cuantos-extintores-necesita-un-local",
    badge: "NOM-002-STPS",
    blurb: "Dotación mínima por superficie en riesgo ordinario y alto, distancias reales de recorrido y altura máxima de instalación.",
    cta: "Cálculo de extintores por local",
    foto: "catalogo/guia-cuantos-extintores-local",
  },
  {
    title: "Inspección de Protección Civil en CDMX",
    href: "/guias/inspeccion-proteccion-civil-cdmx",
    badge: "Protección civil",
    blurb: "Qué verifica la autoridad en establecimientos mercantiles: giro, aforo, equipo visible, señalización NOM-003 y programa interno.",
    cta: "Inspección de Protección Civil",
    foto: "catalogo/guia-inspeccion-proteccion-civil",
  },
  {
    title: "Rutas de evacuación y lámparas de emergencia",
    href: "/guias/rutas-de-evacuacion-y-lamparas-de-emergencia",
    badge: "Evacuación",
    blurb: "Distancia máxima a la ruta, apertura de puertas de salida, iluminación de emergencia y señalamiento fotoluminiscente.",
    cta: "Rutas de evacuación y lámparas",
    foto: "catalogo/guia-rutas-evacuacion-lamparas",
  },
];

export const FAQ_COTIZAR = {
  title: "Datos previos para cotizar en CDMX",
  desc: "Reúne estos cinco puntos de tu inmueble antes de solicitar propuesta por equipo o servicio.",
  points: [
    "Uso del inmueble, alcaldía y niveles",
    "Áreas específicas y superficie aproximada",
    "Equipo nuevo frente a equipo existente",
    "Cantidad y datos de etiqueta o servicio requerido",
    "Croquis y fichas o anexos a solicitar",
  ],
  cta: {text: "Guía de cotización en CDMX", href: "/cotizar"},
  link: {text: "Preguntas frecuentes de Bombero CDMX", href: "/preguntas-frecuentes"},
};

export const CIERRE = {
  title: "Organiza el inventario y prepara tu cotización en CDMX",
  desc: "Revisa los cinco pasos para estructurar tu solicitud por inmueble, equipo o servicio técnico en las dieciséis alcaldías.",
  badge: "Atención enfocada en la Ciudad de México · 16 alcaldías",
  ctas: [["/cotizar", "Guía de cotización en CDMX"], ["/catalogo", "Catálogo de equipo contra incendio"]],
};

export { PIE } from './pie.ts';
export const SOCIAL: { href: string; nombre: string }[] = [];
export const LEGAL: { href: string; nombre: string }[] = [];
