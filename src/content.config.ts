import { defineCollection } from "astro:content";
import { articulo } from "./schemas/articulos";
import { glob, file } from "astro/loaders";
import { pagina } from "./schemas/editorial";
import { producto, marca } from "./schemas/productos";
import { ficha } from "./schemas/fichas";
export const collections = {
  articulos: defineCollection({ loader: glob({ base: "./src/content/articulos", pattern: "*.md" }), schema: articulo }),
  fichas: defineCollection({ loader: file("src/config/fichas.json"), schema: ficha }),
  editorial: defineCollection({
    loader: file("src/config/mapa-keywords.json", {
      parser: (texto) =>
        Object.fromEntries(
          pagina
            .array()
            .parse(JSON.parse(texto))
            .map((entrada) => [
              entrada.ruta === "/" ? "portada" : entrada.ruta.slice(1),
              entrada,
            ]),
        ),
    }),
    schema: pagina,
  }),
  productos: defineCollection({
    loader: file("src/config/productos.json"),
    schema: producto,
  }),
  marcas: defineCollection({
    loader: file("src/config/marcas.json"),
    schema: marca,
  }),
};
