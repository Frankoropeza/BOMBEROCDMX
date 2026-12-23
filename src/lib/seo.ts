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

type Miga = { ruta: string; nombre: string };

export function nodosPagina(ruta: string, nombre: string, migas: Miga[] = []) {
  const url = new URL(ruta, SITE.url).href;
  const organizacion = { "@id": SITE.url + "/#organizacion" };
  const sitio = { "@id": SITE.url + "/#sitio" };
  const nodos: Record<string, unknown>[] = [
    { "@type": "Organization", ...organizacion, name: SITE.name, url: SITE.url },
    { "@type": "WebSite", ...sitio, name: SITE.nombreSocial, url: SITE.url, publisher: organizacion },
    { "@type": "WebPage", name: nombre, url, isPartOf: sitio },
  ];
  if (migas.length) {
    nodos.push({
      "@type": "BreadcrumbList",
      itemListElement: migas.map(({ ruta, nombre }, i) => ({
        "@type": "ListItem", position: i + 1, name: nombre, item: new URL(ruta, SITE.url).href,
      })),
    });
  }
  return nodos;
}
