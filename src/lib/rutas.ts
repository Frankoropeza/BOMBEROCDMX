import mapa from "../config/mapa-keywords.json" with { type: "json" };
import { pagina } from "../schemas/editorial.ts";
import type { z } from "astro/zod";
export type Entrada = z.output<typeof pagina>;
export const manifiesto = pagina.array().parse(mapa);
export function publicables(entradas = manifiesto) {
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
  return candidatas.filter((e) => disponible(e.ruta));
}
export const direcciones = ["d1", "d2", "d3"] as const;
export type Direccion = (typeof direcciones)[number];
