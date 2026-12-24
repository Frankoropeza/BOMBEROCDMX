import { produccion } from "../../scripts/entorno.mjs";
import mapa from "../config/mapa-keywords.ts";
import { pagina } from "../schemas/editorial.ts";
import type { z } from "astro/zod";
export type Entrada = z.output<typeof pagina>;
export function nombreFicha(entrada: Entrada) {
  return entrada.ruta === "/extintores" ? "Extintores" : entrada.preview?.h1 ?? entrada.consulta;
}
import registros from "../config/fichas.ts";
import { ficha } from "../schemas/fichas.ts";

export const fichas = ficha.array().parse(Object.values(registros));
const editoriales = fichas.filter(f => f.publicable).map(f => ({
  actualizacion: f.actualizacion, variantesDescripcion: f.variantesDescripcion,
  ruta: f.ruta, consulta: f.tipo, estado: "aprobada",
  preview: {
    fuente: f.fuente ?? "DATOS-BOMBEROCDMX-F2-L5", h1: f.h1, heroDerecho: f.heroDerecho, resumen: f.definicion,
    modulos: f.modulos, descripcion: f.descripcion, secciones: f.secciones,
    enlaces: f.enlaces, faq: f.faq,
    foto: f.imagen ? { direccion: "catalogo", nombre: f.imagen.src.split("/")[1] } : undefined,
  },
}));
import { articulos } from "./articulos.ts";

const guias = articulos.map(g => ({
  actualizacion: g.actualizacion, publicacion: g.fecha, variantesDescripcion: g.variantesDescripcion,
  ruta: g.ruta, consulta: g.title, estado: "aprobada",
  preview: {
    fuente: g.fuentes.map(f => f.titulo).join(" · "), h1: g.title, resumen: g.apertura,
    modulos: g.tripleta, descripcion: g.description,
    enlaces: g.relacionados, faq: g.faqs.map(f => [f.question, f.answer]),
    foto: { direccion: "catalogo", nombre: g.heroImage },
    secciones: [g.faqTitulo],
  },
}));
export const manifiesto = pagina.array().parse([...mapa, ...editoriales, ...guias]);
const destino = process.env.BOMBEROCDMX_DESTINO;
const previewLocal = destino === "preview" && !process.env.CF_PAGES && process.env.CI !== "true"
  && process.env.BOMBEROCDMX_PRODUCCION !== "1";
export const esPreview = destino !== "produccion" && (previewLocal || !produccion);
export function publicables(entradas = manifiesto, preview = esPreview) {
  const revision = entradas.flatMap(e => {
    const p = e.preview;
    if (e.draft || !p) return [];
    return [{ ...e, consulta: p.h1, contenido: p.resumen, modulos: p.modulos, descripcion: p.descripcion }];
  });
  const candidatas = entradas.filter(
    (e) =>
      e.estado === "aprobada" &&
      !e.draft &&
      e.fuentes?.length &&
      e.contenido?.trim() &&
      e.modulos?.length === 3 &&
      e.descripcion?.trim(),
  );
  const porRuta = new Map(candidatas.map((e) => [e.ruta, e]));
  for (const e of revision) {
    if (e.estado === "aprobada" && !porRuta.has(e.ruta)) porRuta.set(e.ruta, e);
  }
  function disponible(ruta: string): boolean {
    if (!porRuta.has(ruta)) return false;
    return (
      ruta === "/" || disponible(ruta.slice(0, ruta.lastIndexOf("/")) || "/")
    );
  }
  const publicadas = [...porRuta.values()].filter(e => disponible(e.ruta));
  // El corte de revisión tiene navegación plana desde la portada.
  if (!preview || !revision.some(e => e.ruta === "/")) return publicadas;
  const rutasFicha = new Set(fichas.map(f => f.ruta));
  return [...publicadas, ...revision.filter(e => !rutasFicha.has(e.ruta) && !publicadas.some(p => p.ruta === e.ruta))];
}
export const direcciones = ["d1", "d2", "d3"] as const;
export type Direccion = (typeof direcciones)[number];

export const paginas = publicables();
export const porRuta = new Map(paginas.map(p => [p.ruta, p]));
export const disponibles = new Set(porRuta.keys());

const serviciosPublicados = new Set(publicables(manifiesto, false).filter(p => p.ruta.startsWith('/servicios/')).map(p => p.ruta));
for (const g of articulos) {
  for (const ruta of g.relatedServices) if (!serviciosPublicados.has(ruta)) throw new Error(g.ruta + ': servicio no publicado ' + ruta);
}
