import { z } from "astro/zod";
import { fuente, imagenDocumentada, ruta, variantes } from "./editorial.ts";

const texto = z.string().trim().min(1);
export const especificacion = z.object({
  nombre: texto,
  valor: texto,
  fuente: z.union([fuente, z.literal("ficha del fabricante")]),
}).strict().refine(
  (fila) => !/\p{N}/u.test(fila.valor) || typeof fila.fuente === "object",
  { message: "Cada especificación numérica requiere su fuente documental", path: ["fuente"] },
);

export const ficha = z.object({
  fuente: texto.optional(),
  ruta,
  actualizacion: z.iso.date(),
  variantesDescripcion: variantes.optional(),
  familiaPadre: ruta,
  tipo: texto,
  h1: texto,
  badges: z.array(texto).length(3),
  secciones: z.array(texto).length(6),
  enlaces: z.array(z.tuple([ruta, texto])).length(4),
  modulos: z.tuple([texto, texto, texto]),
  descripcion: texto.min(140).max(155),
  solucion: ruta,
  servicio: ruta,
  claseDeFuego: texto.nullable(),
  usoPrevisto: texto,
  specs: z.array(especificacion).min(1),
  aplicaciones: z.array(texto).min(1),
  cotizacion: z.array(texto).min(1),
  mantenimiento: texto,
  normas: z.array(z.object({ id: texto, texto, url: z.httpUrl() }).strict()),
  faq: z.array(z.tuple([texto, texto])).length(8),
  imagen: imagenDocumentada.extend({ src: texto }).strict().nullable(),
  publicable: z.boolean(),
}).strict().refine(f => f.ruta.slice(0, f.ruta.lastIndexOf("/")) === f.familiaPadre, "La ficha requiere su padre inmediato");
