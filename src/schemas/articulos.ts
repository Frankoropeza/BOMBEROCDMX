import { z } from "astro/zod";
import { ruta, variantes } from "./editorial.ts";

const texto = z.string().trim().min(1);
export const articulo = z.object({
  relatedServices: z.array(ruta).min(1),
  actualizacion: z.iso.date(),
  variantesDescripcion: variantes.optional(),
  title: texto,
  tripleta: z.tuple([texto, texto, texto]),
  description: texto.min(110).max(155),
  fecha: z.iso.date(),
  grupo: z.enum(["Extintores", "Protección civil", "Brigadas"]),
  pregunta: texto,
  apertura: texto,
  heroImage: z.string().regex(/^[a-z0-9-]+$/),
  alt: texto.min(8),
  faqTitulo: texto,
  fuentes: z.array(z.object({ titulo: texto, url: z.httpUrl() }).strict()).min(1),
  relacionados: z.array(z.tuple([ruta, texto])).min(5),
  faqs: z.array(z.object({ question: texto, answer: texto }).strict()).min(8),
}).strict();
