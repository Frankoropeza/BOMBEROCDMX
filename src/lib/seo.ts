import { execFileSync } from "node:child_process";
import { CONTACT, SITE } from "../config/site";
export function buildMeta({ ruta, modulos, descripcion }: { ruta: string; modulos?: string[]; descripcion?: string }) {
  if (!modulos?.length || !descripcion) throw new Error('Metadatos incompletos en ' + ruta);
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

type Destino = { ruta: string; nombre: string };
type OpcionesPagina = {
  migas?: Destino[];
  lista?: Destino[];
  coleccion?: boolean;
  encabezado?: string;
};

const organizacion = { "@id": SITE.url + "/#organization" };
const sitio = { "@id": SITE.url + "/#website" };
const ciudad = { "@type": "City", name: SITE.ciudad };
let fechaManifiesto: string | undefined;

function fechaGuia() {
  fechaManifiesto ??= execFileSync("git", [
    // La división del manifiesto no es una revisión editorial. Sigue sus modificaciones en ambos formatos.
    "log", "--no-renames", "--diff-filter=M", "-1", "--format=%cI", "--", "src/config/mapa-keywords.json", "src/config/editorial",
  ], { encoding: "utf8" }).trim();
  // En un clon superficial puede faltar el historial anterior a la separación por rutas.
  // Fecha editorial comprobada con git log -1 en el manifiesto publicado en 3b2112e.
  return fechaManifiesto || "2026-12-23T15:20:18-06:00";
}

export function nodosPagina(ruta: string, meta: { title: string; description: string }, opciones: OpcionesPagina = {}) {
  const url = new URL(ruta, SITE.url).href;
  const id = (fragmento: string) => ({ "@id": url + "#" + fragmento });
  const tipo = opciones.coleccion ? "CollectionPage" : ruta === "/nosotros" ? "AboutPage" : ruta === "/contacto" ? "ContactPage" : "WebPage";
  const pagina: Record<string, unknown> = {
    "@type": tipo, ...id("webpage"), url, name: meta.title, description: meta.description,
    inLanguage: "es-MX", isPartOf: sitio, about: organizacion,
  };
  const nodos: Record<string, unknown>[] = [
    { "@type": "Organization", ...organizacion, name: SITE.nombreSocial, url: SITE.url + "/",
      logo: { "@type": "ImageObject", url: new URL(CONTACT.logo, SITE.url).href }, areaServed: ciudad },
    { "@type": "WebSite", ...sitio, name: SITE.nombreSocial, url: SITE.url + "/", inLanguage: "es-MX", publisher: organizacion },
    pagina,
  ];
  if (opciones.migas?.length) {
    pagina.breadcrumb = id("breadcrumb");
    nodos.push({
      "@type": "BreadcrumbList", ...id("breadcrumb"),
      itemListElement: opciones.migas.map(({ ruta, nombre }, i) => ({
        "@type": "ListItem", position: i + 1, name: nombre, item: new URL(ruta, SITE.url).href,
      })),
    });
  }
  if (opciones.lista?.length) {
    const lista = id(ruta === "/" ? "familias" : "list");
    pagina.mainEntity = lista;
    nodos.push({
      "@type": "ItemList", ...lista,
      ...(ruta === "/" && { name: "Familias de equipo contra incendio en CDMX" }),
      itemListElement: opciones.lista.map(({ ruta, nombre }, i) => ({
        "@type": "ListItem", position: i + 1, name: nombre, url: new URL(ruta, SITE.url).href,
      })),
    });
  }
  if (ruta.startsWith("/servicios/")) {
    pagina.mainEntity = id("service");
    nodos.push({
      "@type": "Service", ...id("service"), name: opciones.encabezado,
      serviceType: opciones.encabezado?.replace(/ en CDMX$/i, ""), provider: organizacion, areaServed: ciudad,
    });
  }
  if (ruta.startsWith("/normativa-cdmx/")) {
    pagina.mainEntity = id("article");
    nodos.push({
      "@type": "TechArticle", ...id("article"), headline: opciones.encabezado, inLanguage: "es-MX",
      author: organizacion, publisher: organizacion, dateModified: fechaGuia(), mainEntityOfPage: id("webpage"),
    });
  }
  return nodos;
}

export function grafo(nodos: Record<string, unknown>[]) {
  return { '@context': 'https://schema.org', '@graph': nodos };
}
