import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { articulo } from "../schemas/articulos.ts";
import { partir } from "../../scripts/lib/con07.mjs";

// Los gates de Node y Astro forman el manifiesto desde los mismos Markdown.
const carpeta = "src/content/articulos";
export const articulos = readdirSync(carpeta).filter(nombre => nombre.endsWith(".md")).sort().map(nombre => {
  const archivo = join(carpeta, nombre);
  const partes = partir(readFileSync(archivo, "utf8"));
  if (!partes) throw new Error("Sin frontmatter en " + archivo);
  return { ruta: "/guias/" + nombre.slice(0, -3), ...articulo.parse(parse(partes.fm)) };
});
