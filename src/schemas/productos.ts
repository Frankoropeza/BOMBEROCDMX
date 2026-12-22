import { z } from "astro/zod";
import { fuente, imagenDocumentada, ruta } from "./editorial";
export const marca = z
  .object({
    nombre: z.string().min(1),
    relacion: z.enum(["distribuidor-documentado", "revendedor", "bajo-pedido"]),
    respaldo: fuente.optional(),
  })
  .strict()
  .refine(
    (m) => m.relacion !== "distribuidor-documentado" || Boolean(m.respaldo),
    "Falta respaldo de distribución",
  );
export const producto = z
  .object({
    modelo: z.string().min(1),
    marca: z.string().min(1),
    categoria: ruta.optional(),
    sistema: ruta.optional(),
    especificaciones: z
      .array(
        z
          .object({
            campo: z.string().min(1),
            valor: z.string().min(1),
            fuente,
          })
          .strict(),
      )
      .min(1),
    fotos: z.array(
      imagenDocumentada
        .extend({ src: z.string().min(1), identificacion: fuente })
        .strict()
        .refine(
          (f) => f.origen !== "ia",
          "La foto de producto exige identificación fiel",
        ),
    ),
  })
  .strict()
  .refine(
    (p) => Boolean(p.categoria) !== Boolean(p.sistema),
    "El producto requiere exactamente un padre",
  );
