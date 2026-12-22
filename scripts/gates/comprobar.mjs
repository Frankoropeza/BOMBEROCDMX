import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "node-html-parser";
import { SITE, CONTACT } from "../../src/config/site.ts";
import { manifiesto, publicables, direcciones } from "../../src/lib/rutas.ts";
import imagenes from "../../src/config/imagenes.json" with { type: "json" };
import claims from "./claims.mjs";
import placeholders from "./placeholders.mjs";
import metas from "./metas.mjs";
import { cargarPaginas, esNoindex } from "./lib.mjs";
import { produccion } from "../entorno.mjs";
const paginas = cargarPaginas();
const aprobadas = publicables();
const esperadas = new Set(aprobadas.map((e) => e.ruta));
const referencias = direcciones.map((d) => "/referencia/" + d);
const sitemap = parse(readFileSync("dist/sitemap.xml", "utf8"))
  .querySelectorAll("loc")
  .map((x) => x.text);
const errores = [];
function verificar(condicion, mensaje) {
  if (!condicion) errores.push(mensaje);
}
for (const control of [claims, placeholders, metas]) {
  const r = control();
  if (
    control === placeholders &&
    produccion &&
    Object.values(CONTACT).includes("PENDIENTE")
  )
    r.errores.push("NAP pendiente en configuración");
  console.log(r.nombre + ": " + r.errores.length + " fallos");
  errores.push(...r.errores);
}
verificar(
  new Set(manifiesto.map((e) => e.ruta)).size === manifiesto.length,
  "Ruta duplicada en manifiesto",
);
for (const ruta of [...esperadas, ...referencias, "/404"])
  verificar(
    paginas.some((p) => p.ruta === ruta),
    "Falta HTML " + ruta,
  );
verificar(
  !produccion || aprobadas.length > 0,
  "Producción requiere contenido aprobado",
);
verificar(
  sitemap.length === esperadas.size,
  "Cantidad de URLs del sitemap distinta del manifiesto",
);
for (const ruta of esperadas)
  verificar(
    sitemap.includes(new URL(ruta, SITE.url).href),
    "Ausente en sitemap: " + ruta,
  );
const hosts = (process.env.BOMBEROCDMX_DOMINIOS_PORTAFOLIO ?? "")
  .split(",")
  .filter(Boolean);
let fotos = 0;
for (const p of paginas) {
  const referencia = referencias.includes(p.ruta);
  verificar(
    referencia || p.ruta === "/404" || esperadas.has(p.ruta),
    "Ruta no aprobada " + p.ruta,
  );
  verificar(
    esNoindex(p) === !esperadas.has(p.ruta),
    "Robots incorrecto " + p.ruta,
  );
  for (const a of p.raiz.querySelectorAll("a[href]")) {
    const u = new URL(a.getAttribute("href"), new URL(p.ruta, SITE.url));
    if (
      u.origin === SITE.url &&
      referencias.includes(u.pathname) &&
      u.pathname !== p.ruta
    )
      errores.push("Enlace hacia muestra " + u);
    if (hosts.includes(u.hostname) || a.hasAttribute("data-portafolio")) {
      const rel = (a.getAttribute("rel") ?? "").split(/\s+/);
      verificar(
        rel.includes("external") &&
          rel.includes("noopener") &&
          !rel.some((v) => ["ugc", "sponsored", "nofollow"].includes(v)),
        "Rel de portafolio " + u,
      );
    }
  }
  if (!referencia) continue;
  const d = p.ruta.split("/").pop();
  for (const nombre of ["hero", "fam-1", "fam-2", "fam-3", "fam-4"]) {
    const registro = imagenes[d + "/" + nombre];
    const img = p.raiz
      .querySelectorAll("picture img")
      .find((i) => i.getAttribute("alt") === registro.alt);
    verificar(
      img &&
        img.getAttribute("data-origen") === registro.origen &&
        img.getAttribute("data-licencia") === registro.licencia,
      "Procedencia incorrecta " + d + "/" + nombre,
    );
    if (!img) continue;
    for (const el of [img, ...img.parentNode.querySelectorAll("source")]) {
      const candidatos = (el.getAttribute("srcset") ?? "")
        .split(",")
        .map((v) => v.trim().split(/\s+/));
      verificar(candidatos.length >= 3, "Sin srcset " + nombre);
      for (const [url, w] of candidatos) {
        const ancho = parseInt(w);
        verificar(ancho <= 1600, "Variante mayor a 1600 " + url);
        if (ancho <= 800)
          verificar(
            statSync(join("dist", url)).size < 120000,
            "Variante móvil supera 120 KB " + url,
          );
      }
    }
    fotos++;
  }
}
console.log(
  "Manifiesto: " +
    manifiesto.length +
    " rutas, " +
    esperadas.size +
    " publicables. HTML: " +
    paginas.length +
    ". Sitemap: " +
    sitemap.length +
    ". Fotos: " +
    fotos +
    ".",
);
if (errores.length) {
  console.error(errores.join("\n"));
  process.exitCode = 1;
}
