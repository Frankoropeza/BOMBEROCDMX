import { SITE } from "../config/site";

export function GET() {
  const manifest = {
    name: SITE.nombreSocial,
    short_name: SITE.nombreSocial,
    description: "Equipo contra incendio, equipo para bomberos, servicios técnicos y guías normativas en la Ciudad de México.",
    lang: "es-MX",
    start_url: "/",
    display: "standalone",
    theme_color: SITE.themeColor,
    background_color: SITE.themeColor,
    icons: [192, 512].map(size => ({
      src: `/marca/${SITE.conceptoLogo}/icon-${size}.png`,
      sizes: `${size}x${size}`,
      purpose: "any",
      type: "image/png",
    })),
  };
  return new Response(JSON.stringify(manifest), { headers: { "Content-Type": "application/manifest+json" } });
}
