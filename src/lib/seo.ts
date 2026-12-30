import { FAMILIAS_PORTADA } from '../config/familias-portada';
import { fotoSocial, rutaSocial } from './foto-social';
import { porRuta } from './rutas';
import { CONTACT, SITE } from "../config/site";
// Título visible por ruta: una frase con la búsqueda real de la gente, hasta 60
// caracteres y sin barras (decisión de Frank, 2026-12-29). Los módulos siguen
// gobernando la descripción; scripts/gates/tripleta.mjs comprueba las dos cosas.
import TITULOS from "../config/titulos.json";
export function buildMeta({ ruta, modulos, descripcion }: { ruta: string; modulos?: string[]; descripcion?: string }) {
  if (!modulos?.length || !descripcion) throw new Error('Metadatos incompletos en ' + ruta);
  const title = (TITULOS as Record<string, string>)[ruta];
  if (!title) throw new Error('Falta el título de ' + ruta + ' en src/config/titulos.json');
  return {
    title,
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
export function nodosPagina(ruta: string, meta: { title: string; description: string }, opciones: OpcionesPagina = {}) {
  const url = new URL(ruta, SITE.url).href;
  const entrada = porRuta.get(ruta);
  const imagen = entrada && new URL(rutaSocial(fotoSocial(entrada)), SITE.url).href;
  const id = (fragmento: string) => ({ "@id": url + "#" + fragmento });
  const tipo = opciones.coleccion ? "CollectionPage" : ruta === "/nosotros" ? "AboutPage" : ruta === "/contacto" ? "ContactPage" : "WebPage";
  const pagina: Record<string, unknown> = {
    "@type": tipo, ...id("webpage"), url, name: meta.title, description: meta.description,
    ...(entrada && { dateModified: entrada.actualizacion, primaryImageOfPage: imagen }),
    inLanguage: "es-MX", isPartOf: sitio, about: organizacion,
  };
  const descripcionSitio = porRuta.get("/")?.descripcion;
  const nodos: Record<string, unknown>[] = [
    { "@type": "Organization", ...organizacion, name: SITE.nombreSocial, url: SITE.url + "/",
      description: descripcionSitio, knowsAbout: [...FAMILIAS_PORTADA.map(f => f.title), "protección civil en Ciudad de México"],
      logo: { "@type": "ImageObject", url: new URL(CONTACT.logo, SITE.url).href }, areaServed: ciudad },
    { "@type": "WebSite", ...sitio, description: descripcionSitio, name: SITE.nombreSocial, url: SITE.url + "/", inLanguage: "es-MX", publisher: organizacion },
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
      "@type": "Service", ...id("service"), name: opciones.encabezado, description: meta.description, url,
      category: "Servicios contra incendio", serviceType: opciones.encabezado?.replace(/ en CDMX$/i, ""), provider: organizacion, areaServed: ciudad,
    });
  }
  if (entrada && (ruta.startsWith("/normativa-cdmx/") || ruta.startsWith("/guias/"))) {
    pagina.mainEntity = id("article");
    nodos.push({
      "@type": "TechArticle", ...id("article"), headline: opciones.encabezado, inLanguage: "es-MX",
      author: organizacion, publisher: organizacion,
      ...(ruta.startsWith("/normativa-cdmx/") && { datePublished: entrada.publicacion, dateModified: entrada.actualizacion }),
      image: imagen, mainEntityOfPage: id("webpage"),
    });
  }
  return nodos;
}

export function grafo(nodos: Record<string, unknown>[]) {
  return { '@context': 'https://schema.org', '@graph': nodos };
}
