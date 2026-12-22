import { z } from "astro/zod";
import registros from "../config/imagenes.json";
import type { ImageMetadata } from "astro";
import { imagenDocumentada as ficha } from "../schemas/editorial";
const imagenes = z.record(z.string(), ficha).parse(registros);
const assets = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/referencia/*/*.webp",
  { eager: true },
);
export function imagen(direccion: string, nombre: string) {
  const clave = direccion + "/" + nombre;
  const src = assets["../assets/referencia/" + clave + ".webp"]?.default;
  if (!src || !imagenes[clave])
    throw new Error("Imagen sin procedencia: " + clave);
  return { src, ...imagenes[clave] };
}
