import citas from "../config/pasajes-normativos.json" with { type: "json" };
import normasCatalogo from "../config/normas-catalogo.json" with { type: "json" };
import { z } from "astro/zod";
export const fuente = z
  .object({
    cuaderno: z.string().trim().min(1),
    documento: z.string().trim().min(1),
    pagina: z.number().int().positive(),
    url: z.httpUrl(),
  })
  .strict();
export const imagenDocumentada = z
  .object({
    alt: z.string().trim().min(8),
    origen: z.enum(["propia", "fabricante", "banco", "ia"]),
    licencia: z.string().trim().min(1),
  })
  .strict();
const texto = z.string().trim().min(1);
export const ruta = z.string().regex(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/);
export const variantes = z.tuple([z.array(texto), z.array(texto), z.array(texto)]);
export const pagina = z
  .object({
    ruta,
    consulta: texto,
    parrafos: z.array(z.object({
      h2: texto,
      texto,
      fuentes: z.array(z.object({ fuente: z.enum(["T", "S"]), apartado: texto }).strict()),
    }).strict()).optional(),
    actualizacion: z.iso.date().optional(),
    publicacion: z.iso.date().optional(),
    preview: z.object({
      fuente: texto,
      familia: z.object({ aplicacion: texto, cotizacion: texto, parrafos: z.array(z.array(texto).min(1)).length(5), normas: z.array(z.enum(Object.keys(normasCatalogo) as [keyof typeof normasCatalogo, ...(keyof typeof normasCatalogo)[]])).min(1) }).strict().optional(),
      servicio: z.object({
        alcance: texto, preparacion: texto, documento: texto,
        parrafos: z.array(z.array(texto).min(1)).length(5),
        familias: z.array(z.tuple([ruta, texto])),
        referencias: z.array(z.enum(Object.keys(normasCatalogo) as [keyof typeof normasCatalogo, ...(keyof typeof normasCatalogo)[]])),
      }).strict().optional(),
      guia: z.object({
        pasajes: z.array(z.enum(Object.keys(citas.pasajes) as [keyof typeof citas.pasajes, ...(keyof typeof citas.pasajes)[]])).min(1),
        corto: texto,
      }).strict().optional(),
      bloques: z.array(z.object({ texto, continuacion: z.array(texto).optional(), rutas: z.array(ruta).optional(), cita: z.object({ titulo: texto, url: z.httpUrl() }).strict().optional() }).strict()).length(5).optional(),
      foto: z.object({ direccion: texto, nombre: texto }).strict().optional(),
      resumen: texto,
      heroDerecho: z.array(texto).min(1).max(2).optional(),
      h1: texto,
      modulos: z.tuple([texto, texto, texto]),
      descripcion: texto.min(110).max(155),
      secciones: z.array(texto).min(1),
      enlaces: z.array(z.tuple([ruta, texto])).min(4),
      faq: z.array(z.tuple([texto, texto])).min(8).nullable(),
    }).strict().optional(),
    estado: z.enum(["cerrada", "aprobada"]).default("cerrada"),
    draft: z.boolean().default(false),
    contenido: texto.optional(),
    fuentes: z.array(fuente).optional(),
    modulos: z.tuple([texto, texto, texto]).optional(),
    variantesDescripcion: z
      .tuple([z.array(texto), z.array(texto), z.array(texto)])
      .optional(),
    descripcion: texto.optional(),
  })
  .strict().superRefine((e, ctx) => {
    if (!e.preview) return;
    const guia = e.ruta.startsWith("/guias/");
    const cantidad = guia ? 1 : e.ruta === "/guias" ? 4 : 6;
    if (e.preview.secciones.length !== cantidad || (!guia && e.preview.enlaces.length !== 4)) {
      ctx.addIssue({ code: "custom", message: "Secciones o enlaces incompatibles con el molde editorial" });
    }
  });
