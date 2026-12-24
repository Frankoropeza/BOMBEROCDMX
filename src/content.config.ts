import { defineCollection } from "astro:content";
import { articulo } from "./schemas/articulos";
import { glob, file } from "astro/loaders";
import { pagina } from "./schemas/editorial";
import { producto, marca } from "./schemas/productos";
import { ficha } from "./schemas/fichas";
export const collections = {
  articulos: defineCollection({ loader: glob({ base: "./src/content/articulos", pattern: "*.md" }), schema: articulo }),
  fichas: defineCollection({
    loader: glob({ base: "./src/config/fichas", pattern: "**/*.json", generateId: ({ entry }) => entry.slice(0, -5) }),
    schema: ficha,
  }),
  editorial: defineCollection({
    loader: glob({ base: "./src/config/editorial", pattern: "**/*.json", generateId: ({ entry }) => entry.slice(0, -5) }),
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
