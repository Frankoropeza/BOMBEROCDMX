import { publicables } from "../lib/rutas";
import { SITE } from "../config/site";
export function GET() {
  const urls = publicables().map(
    (e) => "<url><loc>" + new URL(e.ruta, SITE.url).href + "</loc><lastmod>" + e.actualizacion + "</lastmod></url>",
  );
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
}
