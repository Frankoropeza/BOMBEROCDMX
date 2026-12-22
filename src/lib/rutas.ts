import { produccion } from "../../scripts/entorno.mjs";
import mapa from "../config/mapa-keywords.json" with { type: "json" };
import { pagina } from "../schemas/editorial.ts";
import type { z } from "astro/zod";
export type Entrada = z.output<typeof pagina>;
export const manifiesto = pagina.array().parse(mapa);
const destino = process.env.BOMBEROCDMX_DESTINO;
const previewLocal = destino === "preview" && !process.env.CF_PAGES && process.env.CI !== "true"
  && process.env.BOMBEROCDMX_PRODUCCION !== "1";
export function publicables(entradas = manifiesto, preview = destino !== "produccion" && (previewLocal || !produccion)) {
  const revision = preview ? entradas.flatMap(e => {
    const p = e.preview;
    if (e.draft || !p) return [];
    return [{ ...e, consulta: p.h1, contenido: p.resumen, modulos: p.modulos, descripcion: p.descripcion }];
  }) : [];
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
  function disponible(ruta: string): boolean {
    if (!porRuta.has(ruta)) return false;
    return (
      ruta === "/" || disponible(ruta.slice(0, ruta.lastIndexOf("/")) || "/")
    );
  }
  const publicadas = candidatas.filter(e => disponible(e.ruta));
  // El corte de revisión tiene navegación plana desde la portada.
  if (!revision.some(e => e.ruta === "/")) return publicadas;
  return [...publicadas, ...revision.filter(e => !publicadas.some(p => p.ruta === e.ruta))];
}
export const direcciones = ["d1", "d2", "d3"] as const;
export type Direccion = (typeof direcciones)[number];
