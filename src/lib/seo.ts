import { SITE } from "../config/site";
export function buildMeta(
  ruta: string,
  modulos: string[],
  descripcion: string,
) {
  return {
    title: modulos.join(" | "),
    description: descripcion,
    canonical: new URL(ruta, SITE.url).href,
  };
}
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}
