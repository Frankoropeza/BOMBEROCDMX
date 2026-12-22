import { build } from "astro";
import { produccion } from "./entorno.mjs";

// Astro cambia NODE_ENV durante el build. Congelamos antes el destino real.
process.env.BOMBEROCDMX_DESTINO = produccion ? "produccion" : "preview";
await build({});
