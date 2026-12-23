import { z } from "astro/zod";
import registros from "../config/imagenes.json";
import type { ImageMetadata } from "astro";
import { imagenDocumentada as ficha } from "../schemas/editorial";
import fichas from "../config/fichas.json";
const fotosFichas = Object.values(fichas).flatMap(({ imagen }) => {
  if (!imagen) return [];
  const { src, ...datos } = imagen;
  return [[src, datos]];
});
const imagenes = z.record(z.string(), ficha).parse({ ...registros, ...Object.fromEntries(fotosFichas) });
const assets = import.meta.glob<{ default: ImageMetadata }>(
  ["../assets/referencia/*/*.webp", "../assets/catalogo/*.webp"],
  { eager: true },
);
export function imagen(direccion: string, nombre: string) {
  const clave = direccion + "/" + nombre;
  const carpeta = direccion === "catalogo" ? "../assets/" : "../assets/referencia/";
  const src = assets[carpeta + clave + ".webp"]?.default;
  if (!src || !imagenes[clave])
    throw new Error("Imagen sin procedencia: " + clave);
  return { src, ...imagenes[clave] };
}

export const tamanosInterior = '(max-width: 959px) calc(100vw - 32px), (max-width: 1248px) 40vw, 493px';

export function variantesFoto(src: ImageMetadata, prioritaria: boolean) {
  const maximo = Math.min(1600, src.width);
  return {
    src,
    widths: [...[360, 480, 640, 800, 1120].filter(w => w < maximo), maximo],
    width: Math.min(prioritaria ? 1600 : 800, maximo),
    quality: 50,
  };
}
