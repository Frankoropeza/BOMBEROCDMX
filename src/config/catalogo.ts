import { FAMILIAS_PORTADA } from './familias-portada.ts';
export { FAMILIAS_PORTADA };

export const familiasMuestra = [
  {
    nombre: "Extintores",
    id: "extintores",
    detalle:
      "Extintores de polvo químico seco, de dióxido de carbono y de agentes limpios.",
  },
  {
    nombre: "Equipo para bomberos",
    id: "equipo-para-bomberos",
    detalle:
      "Trajes estructurales, cascos y equipos de respiración autónoma (SCBA).",
  },
  {
    nombre: "Detección y alarma",
    id: "deteccion-y-alarma",
    detalle: "Detectores de humo, alarmas y paneles de detección.",
  },
  {
    nombre: "Equipo para brigadas",
    id: "brigadas-y-primeros-auxilios",
    detalle: "Botiquines y camillas para brigadas de primeros auxilios.",
  },
] as const;
export const familias = FAMILIAS_PORTADA.map(f => ({
  id: f.href.slice(1), nombre: f.title, detalle: f.blurb,
}));
export const servicios = [
  "Asesoría técnica",
  "Mantenimiento SCBA",
  "Capacitación NFPA",
  "Documentación para licitaciones",
  "Post-venta",
  "Recarga y mantenimiento de extintores",
  "Prueba hidrostática",
  "Instalación de sistemas",
  "Capacitación de brigadas",
  "Programa interno de protección civil",
];
export const preguntas = [
  ["¿Dónde se ofrecen los servicios?", "En la Ciudad de México."],
  [
    "¿Qué familias de equipo incluye el catálogo?",
    familiasMuestra.map((f) => f.nombre).join(", ") + ".",
  ],
  [
    "¿Qué servicios hay para extintores?",
    "Recarga y mantenimiento de extintores y prueba hidrostática.",
  ],
  [
    "¿Qué servicios hay para equipos de respiración autónoma?",
    "Mantenimiento SCBA.",
  ],
  [
    "¿Qué opciones de capacitación hay?",
    "Capacitación NFPA y capacitación de brigadas.",
  ],
  [
    "¿Qué apoyo se ofrece para licitaciones?",
    "Documentación para licitaciones y asesoría técnica.",
  ],
  [
    "¿Qué servicios se ofrecen para sistemas contra incendio?",
    "Instalación de sistemas y servicio post-venta.",
  ],
  [
    "¿Se ofrece el programa interno de protección civil?",
    "Sí, forma parte de los servicios en la Ciudad de México.",
  ],
];
